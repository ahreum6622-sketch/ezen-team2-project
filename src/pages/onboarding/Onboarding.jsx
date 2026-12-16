// 온보딩: ① 나라(언어) 고르기 → ② 응원팀 고르기 → ③ 팀 컬러 연출
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, COUNTRIES, LANGS } from '../../store.jsx'
import { teamById } from '../../data/teams.js'

// 팀 선택 화면 순서 (피그마 기준)
const TEAM_ORDER = ['t1', 'gen', 'hle', 'dk', 'kt', 'drx', 'bfx', 'ns', 'bro', 'dns']
import { TeamLogo } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import './onboarding.css'

export default function Onboarding() {
  const { state, set, t, L } = useApp()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  // 팀은 '적용하기'를 눌러야 앱에 적용돼요 (고르는 동안은 화면 색이 그대로)
  const [pick, setPick] = useState(state.teamId || null)
  const team = teamById(state.teamId)

  const pickCountry = (c) => set({ country: c.id, lang: c.lang })
  const applyTeam = () => {
    set({ teamId: pick === 'none' ? null : pick, teamTheme: true })
    setStep(2)
  }
  const skip = () => {
    set({ teamId: null })
    setStep(2)
  }
  const finish = () => {
    set({ onboarded: true })
    nav('/home', { replace: true })
  }

  return (
    <main className={'onb' + (step === 2 ? ' reveal' : '')}>
      <div className="onb-head">
        {step > 0 && step < 2 ? (
          <button className="onb-back" onClick={() => setStep(step - 1)} aria-label={t('common.back')}>
            <Icon name="back" size={22} />
          </button>
        ) : (
          <span className="onb-back" />
        )}
        <span />
        {step === 1 ? <button className="onb-skip" onClick={skip}>{t('onb.skip')}</button> : <span className="onb-back" />}
      </div>

      {step === 0 && (
        <section className="onb-body page-enter">
          <h1 className="onb-title">{t('onb.countryTitle')}</h1>
          <p className="onb-desc">{t('onb.countryDesc')}</p>
          <ul className="onb-countries">
            {COUNTRIES.map((c) => {
              const on = state.country === c.id
              return (
                <li key={c.id}>
                  <button className={'onb-country' + (on ? ' on' : '')} onClick={() => pickCountry(c)} aria-pressed={on}>
                    <span className="onb-code">{c.code}</span>
                    <span className="onb-cname">
                      <b>{c.native}</b>
                      <small>{L(c.name)} · {LANGS.find((l) => l.id === c.lang).label}</small>
                    </span>
                    <span className="onb-radio">{on && <Icon name="check" size={14} stroke={2.6} />}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="onb-cta">
            <button className="btn btn-white btn-block" disabled={!state.country} onClick={() => setStep(1)}>
              {t('common.next')}
            </button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="onb-body onb-teamstep page-enter">
          <h1 className="onb-title center">{t('onb.teamTitle')}</h1>
          <p className="onb-desc center">{t('onb.teamDesc')}</p>
          <ul className="onb-teams">
            {TEAM_ORDER.map((id) => {
              const tm = teamById(id)
              const on = pick === id
              return (
                <li key={id}>
                  <button className={'onb-team' + (on ? ' on' : '')} onClick={() => setPick(id)} aria-pressed={on} style={{ '--tc': tm.color }}>
                    <span className="onb-team-logo"><TeamLogo id={id} size={64} /></span>
                    <span>{id === 't1' || id === 'gen' ? L(tm.name) : L(tm.fullName)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <button className={'onb-none' + (pick === 'none' ? ' on' : '')} onClick={() => setPick('none')} aria-pressed={pick === 'none'}>
            {t('onb.noTeam')}
          </button>
          <p className="onb-none-desc">{t('onb.noTeamDesc')}</p>
          <div className="onb-cta">
            <button className="onb-apply" disabled={!pick} onClick={applyTeam}>{t('onb.apply')}</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="onb-reveal">
          <div className="onb-beams" aria-hidden="true"><i /><i /></div>
          <div className="onb-badge">
            {team ? <TeamLogo id={team.id} size={84} /> : <span className="onb-penta">P</span>}
          </div>
          <h1 className="onb-title center">{team ? t('onb.revealTeam', { team: L(team.name) }) : t('onb.revealLight')}</h1>
          <p className="onb-desc center">{team ? t('onb.revealTeamDesc') : t('onb.revealLightDesc')}</p>
          <div className="onb-cta">
            <button className="btn btn-white btn-block" onClick={finish}>{t('onb.go')}</button>
          </div>
        </section>
      )}
    </main>
  )
}
