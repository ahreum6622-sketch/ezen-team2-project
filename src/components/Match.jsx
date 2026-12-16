// 경기 줄(홈) · 경기 카드(일정)
import { Link } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { teamById } from '../data/teams.js'
import { hm, md, TODAY } from '../time.js'
import { TeamLogo } from './Visuals.jsx'
import Icon from './Icon.jsx'
import './match.css'

export function LiveBadge({ set }) {
  const { t } = useApp()
  return (
    <span className="live-badge">
      LIVE{set ? ` · ${t('match.setN', { n: set })}` : ''}
    </span>
  )
}

// 홈 · 팀 화면의 한 줄짜리 경기
export function MatchRow({ m, showDate }) {
  const { state } = useApp()
  const A = teamById(m.a)
  const B = teamById(m.b)
  const done = m.status === 'done'
  const live = m.status === 'live'
  const dim = done ? ' dim' : ''
  const isToday = m.date.slice(0, 10) === TODAY
  return (
    <Link to={`/match/${m.id}`} className="mrow">
      <span className="mrow-state">
        {live ? <LiveBadge /> : done ? <Done /> : <span className="mrow-time">{showDate && !isToday ? md(m.date, state.timeMode) : hm(m.date, state.lang, state.timeMode)}</span>}
      </span>
      <span className={'mrow-team a' + dim}>
        <b>{A.abbr}</b>
        <TeamLogo id={A.id} size={26} />
      </span>
      <span className={'mrow-score num' + (done ? ' dim' : '') + (m.score ? '' : ' vs')}>
        {m.score ? `${m.score[0]} : ${m.score[1]}` : 'VS'}
      </span>
      <span className={'mrow-team b' + dim}>
        <TeamLogo id={B.id} size={26} />
        <b>{B.abbr}</b>
      </span>
    </Link>
  )
}

function Done() {
  const { t } = useApp()
  return <span className="mrow-done">{t('match.final')}</span>
}

// 일정 화면의 큰 경기 카드
export function MatchCard({ m }) {
  const { t, L, state, toggleAlert, showToast } = useApp()
  const A = teamById(m.a)
  const B = teamById(m.b)
  const live = m.status === 'live'
  const done = m.status === 'done'
  const on = !!state.alerts[m.id]
  const winA = done && m.score[0] > m.score[1]
  const onAlert = (e) => {
    e.preventDefault()
    toggleAlert(m.id)
    if (!on) showToast(t('alert.matchOn'), `${A.abbr} vs ${B.abbr} · ${hm(m.date, state.lang, state.timeMode)}`)
  }
  return (
    <Link to={`/match/${m.id}`} className="mcard">
      <div className="mcard-top">
        <span className="mcard-time">{hm(m.date, state.lang, state.timeMode)}</span>
        {live ? (
          <span className="mcard-live"><span className="live-dot" />LIVE · {t('match.setN', { n: m.set })}</span>
        ) : done ? (
          <span className="mcard-replay"><Icon name="play" size={10} />{t('match.replay')}</span>
        ) : (
          <button className={'mcard-alert' + (on ? ' on' : '')} onClick={onAlert} aria-pressed={on}>
            <Icon name="bell" size={14} />
            {on ? t('alert.on') : t('alert.short')}
          </button>
        )}
      </div>
      <div className="mcard-body">
        <div className={'mcard-team' + (done && !winA ? ' lose' : '')}>
          <TeamLogo id={A.id} size={44} />
          <span>{L(A.name)}</span>
        </div>
        {m.score ? (
          <div className="mcard-score num">
            <b>{m.score[0]}</b>
            <i>:</i>
            <b className={live || winA ? 'sub' : ''}>{m.score[1]}</b>
          </div>
        ) : (
          <div className="mcard-vs num">VS</div>
        )}
        <div className={'mcard-team' + (done && winA ? ' lose' : '')}>
          <TeamLogo id={B.id} size={44} />
          <span>{L(B.name)}</span>
        </div>
      </div>
    </Link>
  )
}
