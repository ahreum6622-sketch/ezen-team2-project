// 알림 설정 (피그마 '마이 · 환경설정 · 알림 설정') — 알림 화면 오른쪽 위 톱니를 누르면 와요
import { useApp } from '../../store.jsx'
import { SubHeader, Switch } from '../../components/Layout.jsx'
import './notifications.css'

const GROUPS = [
  ['match', [['start', true], ['result', true], ['schedule', false]]],
  ['goods', [['release', true], ['restock', true]]],
  ['team', [['notice', false]]],
]

export default function NotificationSettings() {
  const { state, set, t } = useApp()
  const toggle = (k, v) => set((s) => ({ notify: { ...s.notify, [k]: v } }))
  return (
    <main className="nt nt-set page-enter">
      <SubHeader title={t('noti.settings')} />
      <div className="set-body">
        {GROUPS.map(([g, rows]) => (
          <section key={g} className={'set-group ns-' + g}>
            <h2 className="set-label">{t(`ns.g.${g}`)}</h2>
            <div className="set-card">
              {rows.map(([k, desc]) => (
                <div key={k} className="set-row">
                  <span className="set-row-txt">
                    <b>{t(`ns.${k}`)}</b>
                    {desc && <small>{t(`ns.${k}.d`)}</small>}
                  </span>
                  <Switch on={!!state.notify[k]} onChange={(v) => toggle(k, v)} label={t(`ns.${k}`)} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
