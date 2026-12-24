// 마이 메인 (피그마 '마이 · 메인 (선수 프로필형)')
// 프로필(연필 버튼 → 프로필 수정 시트) · 응원팀(내 응원팀 · 입덕테스트 · 팀 테마) · 설정(환경설정) · 고객지원(고객센터 · 약관 및 정책) · 앱 버전
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { Switch } from '../../components/Layout.jsx'
import { TeamLogo, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import ProfileSheet, { Avatar } from './ProfileSheet.jsx'
import './my.css'

// 닉네임은 사용자가 정한 이름이라 언어가 바뀌어도 그대로예요 (아직 없으면 시안 예시 이름)
const SAMPLE_NICK = '유도짱짱맨'

export function Row({ to, onClick, label, value, children }) {
  const inner = (
    <>
      <span className="set-row-txt"><b>{label}</b></span>
      {value && <span className="set-row-val">{value}</span>}
      {children || <Icon name="chevron" size={16} className="set-chev" />}
    </>
  )
  if (to) return <Link to={to} className="set-row">{inner}</Link>
  return <button className="set-row" onClick={onClick}>{inner}</button>
}

export default function My() {
  const { state, set, t, L } = useApp()
  const nav = useNavigate()
  const team = teamById(state.teamId)
  const themed = !!team && state.teamTheme // 팀 테마를 끄거나 응원팀이 없으면 라이트팬 화면
  const [editing, setEditing] = useState(false) // 프로필 수정 시트
  const nick = state.nickname || SAMPLE_NICK

  return (
    <main className="my page-enter">
      <header className="my-head">
        <button className="subhead-back" onClick={() => (history.length > 1 ? nav(-1) : nav('/home'))} aria-label={t('common.back')}><Icon name="back" size={24} /></button>
        <h1>{t('my.title')}</h1>
        <span className="subhead-back" aria-hidden="true" />
      </header>

      <section className="my-profile">
        <span className="my-avatar">
          <Avatar value={state.avatar} />
          <button className="my-edit" onClick={() => setEditing(true)} aria-label={t('my.editProfile')}><Icon name="edit" size={15} /></button>
        </span>
        <div>
          <b className="my-nick">{nick}</b>
          {team ? (
            <span className="my-cheer">
              {team.id === 't1' ? <img src={img('logos/t1-white.png')} alt={team.abbr} className="my-cheer-t1" /> : <TeamLogo id={team.id} size={18} />}
              {t('my.cheeringNow')}
            </span>
          ) : (
            <Link to="/onboarding?step=team&layout=banner" className="my-cheer">{t('my.pickTeam')} <Icon name="chevron" size={14} /></Link>
          )}
        </div>
      </section>

      <div className="set-body my-body">
        <section className="set-group">
          <h2 className="set-label my-label">{t('my.teamSec')}</h2>
          <div className="set-card">
            <Row to="/onboarding?step=team&layout=banner" label={t('my.myTeam')} value={team ? team.abbr : t('my.none')} />
            <Row to="/my/quiz" label={t('my.quiz')} />
            <div className="set-row">
              <span className="set-row-txt"><b>{t('my.teamTheme')}</b><small>{t('my.teamThemeShort')}</small></span>
              <Switch on={state.teamTheme} onChange={(v) => set({ teamTheme: v })} label={t('my.teamTheme')} />
            </div>
          </div>
        </section>
        <section className="set-group">
          <h2 className="set-label my-label">{t('my.setSec')}</h2>
          <div className="set-card"><Row to="/my/settings" label={t('my.settings')} /></div>
        </section>
        <section className="set-group">
          <h2 className="set-label my-label">{t('my.supportSec')}</h2>
          <div className="set-card">
            <Row to="/my/support" label={t('my.support')} />
            <Row to="/my/terms" label={t('my.terms')} />
          </div>
        </section>
        <p className="my-version"><span>{t('my.version')}</span><span>0.1.0</span></p>
      </div>
      {editing && <ProfileSheet nick={nick} onClose={() => setEditing(false)} />}
    </main>
  )
}
