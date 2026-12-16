// 마이: 응원팀 · 팀 테마 켜기/끄기 · 나라·언어 · 시간 기준 · 알림 설정 · 입덕 테스트
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp, COUNTRIES, LANGS } from '../../store.jsx'
import { TEAMS, teamById } from '../../data/teams.js'
import { PageHeader } from '../../components/Layout.jsx'
import { TeamLogo } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { zoneLabel } from '../../time.js'
import './my.css'

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} className={'my-toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}

export default function My() {
  const { state, set, t, L, reset, showToast } = useApp()
  const team = teamById(state.teamId)
  const [picker, setPicker] = useState(null) // 'team' | 'country'
  const [ask, setAsk] = useState(false) // 처음부터 다시 하기 확인창
  const country = COUNTRIES.find((c) => c.id === state.country)
  const likes = Object.keys(state.likes).filter((k) => state.likes[k]).length
  const alerts = Object.keys(state.alerts).filter((k) => state.alerts[k]).length

  return (
    <main className="my page-enter top-grad">
      <PageHeader title={t('my.title')} round={false} />
      <section className="my-profile">
        <span className="my-avatar">{team ? <TeamLogo id={team.id} size={64} /> : <Icon name="user" size={32} />}</span>
        <div>
          <small>{team ? t('my.cheering') : t('my.lightFan')}</small>
          <b>{team ? L(team.fullName) : t('my.noTeam')}</b>
          <span>{country ? `${country.code} · ${LANGS.find((l) => l.id === state.lang).label}` : ''}</span>
        </div>
      </section>
      <div className="my-counts">
        <div><b>{alerts}</b><small>{t('my.alerts')}</small></div>
        <div><b>{likes}</b><small>{t('my.likes')}</small></div>
      </div>

      <section className="my-sec">
        <h2>{t('my.teamSec')}</h2>
        <div className="my-list">
          <button className="my-row" onClick={() => setPicker(picker === 'team' ? null : 'team')} aria-expanded={picker === 'team'}>
            <Icon name="team" size={20} />
            <span>{t('my.myTeam')}</span>
            <em>{team ? L(team.name) : t('my.none')}</em>
            <Icon name="chevron" size={16} />
          </button>
          {picker === 'team' && (
            <div className="my-teams">
              {TEAMS.map((tm) => (
                <button key={tm.id} className={state.teamId === tm.id ? 'on' : ''} onClick={() => { set({ teamId: tm.id }); setPicker(null); showToast(t('team.picked', { team: L(tm.name) })) }} aria-label={L(tm.name)}>
                  <TeamLogo id={tm.id} size={40} ring={state.teamId === tm.id} />
                </button>
              ))}
              <button className={'my-noteam' + (!state.teamId ? ' on' : '')} onClick={() => { set({ teamId: null }); setPicker(null) }}>{t('my.noTeamBtn')}</button>
            </div>
          )}
          <div className={'my-row' + (!team ? ' disabled' : '')}>
            <Icon name="palette" size={20} />
            <span>
              {t('my.teamTheme')}
              <small>{team ? t('my.teamThemeDesc') : t('my.teamThemeNeed')}</small>
            </span>
            <Toggle on={!!team && state.teamTheme} onChange={(v) => team && set({ teamTheme: v })} label={t('my.teamTheme')} />
          </div>
          <Link to="/my/quiz" className="my-row">
            <Icon name="sparkle" size={20} />
            <span>{t('my.quiz')}<small>{t('my.quizDesc')}</small></span>
            <Icon name="chevron" size={16} />
          </Link>
        </div>
      </section>

      <section className="my-sec">
        <h2>{t('my.langSec')}</h2>
        <div className="my-list">
          <button className="my-row" onClick={() => setPicker(picker === 'country' ? null : 'country')} aria-expanded={picker === 'country'}>
            <Icon name="globe" size={20} />
            <span>{t('my.country')}<small>{t('my.countryDesc')}</small></span>
            <em>{country ? country.native : '-'}</em>
            <Icon name="chevron" size={16} />
          </button>
          {picker === 'country' && (
            <div className="my-countries">
              {COUNTRIES.map((c) => (
                <button key={c.id} className={state.country === c.id ? 'on' : ''} onClick={() => { set({ country: c.id, lang: c.lang }); setPicker(null) }}>
                  <span>{c.code}</span>{c.native}
                </button>
              ))}
            </div>
          )}
          <div className="my-row">
            <Icon name="info" size={20} />
            <span>{t('my.lang')}</span>
            <div className="my-langs">
              {LANGS.map((l) => (
                <button key={l.id} className={state.lang === l.id ? 'on' : ''} onClick={() => set({ lang: l.id })} aria-pressed={state.lang === l.id}>{l.label}</button>
              ))}
            </div>
          </div>
          <div className="my-row">
            <Icon name="clock" size={20} />
            <span>{t('my.timeBase')}<small>{t('my.timeBaseDesc', { zone: zoneLabel(state.lang) })}</small></span>
            <div className="my-langs">
              <button className={state.timeMode === 'kst' ? 'on' : ''} onClick={() => set({ timeMode: 'kst' })}>KST</button>
              <button className={state.timeMode === 'local' ? 'on' : ''} onClick={() => set({ timeMode: 'local' })}>{t('match.myTime')}</button>
            </div>
          </div>
        </div>
      </section>

      <section className="my-sec">
        <h2>{t('my.notiSec')}</h2>
        <div className="my-list">
          {['match', 'ticket', 'goods', 'notice'].map((k) => (
            <div className="my-row" key={k}>
              <Icon name={{ match: 'match', ticket: 'ticket', goods: 'bag', notice: 'megaphone' }[k]} size={20} />
              <span>{t(`my.n.${k}`)}<small>{t(`my.n.${k}.d`)}</small></span>
              <Toggle on={state.notify[k]} onChange={(v) => set((s) => ({ notify: { ...s.notify, [k]: v } }))} label={t(`my.n.${k}`)} />
            </div>
          ))}
        </div>
      </section>

      <section className="my-sec">
        <h2>{t('my.etc')}</h2>
        <div className="my-list">
          <div className="my-row"><Icon name="info" size={20} /><span>{t('my.version')}</span><em>0.1.0</em></div>
          <button className="my-row" onClick={() => setAsk(true)}>
            <Icon name="close" size={20} />
            <span>{t('my.reset')}<small>{t('my.resetDesc')}</small></span>
          </button>
        </div>
        <p className="my-note">{t('my.note')}</p>
      </section>

      {ask && (
        <div className="my-dim" onClick={() => setAsk(false)}>
          <div className="my-dialog" role="dialog" aria-modal="true" aria-labelledby="my-dialog-title" onClick={(e) => e.stopPropagation()}>
            <b id="my-dialog-title">{t('my.resetConfirm')}</b>
            <div className="my-dialog-btns">
              <button className="btn btn-ghost" onClick={() => setAsk(false)}>{t('my.cancel')}</button>
              <button className="btn btn-point" onClick={() => { reset(); location.hash = '#/' }}>{t('my.reset')}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
