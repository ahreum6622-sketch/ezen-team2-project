// 홈: 지난 경기 결과 · 선수단(또는 이번 주 POG) · 다가오는 경기 · 공지사항 · 직관 가이드
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { activeTeam } from '../../theme.js'
import { teamById } from '../../data/teams.js'
import { playersOf, playerById, POG } from '../../data/players.js'
import { homeMatches, lastMatch } from '../../data/matches.js'
import { EVENTS } from '../../data/news.js'
import { TopBar, SectionHead } from '../../components/Layout.jsx'
import { MatchRow } from '../../components/Match.jsx'
import { TeamLogo, PlayerPhoto, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { longDate, md, weekday, TODAY } from '../../time.js'
import { mix } from '../../theme.js'
import './home.css'

export default function Home() {
  const { state, t, L } = useApp()
  const team = activeTeam(state)
  const myTeam = teamById(state.teamId)
  // 다가오는 경기: 내 팀 / 전체(모든 팀 중 가장 빠른 3경기)
  const [showAll, setShowAll] = useState(false)

  return (
    <main className="home page-enter">
      <section className="home-top top-grad">
        <TopBar small={longDate(`${TODAY}T12:00`, state.lang)} />
        <LastResult teamId={myTeam?.id} />
      </section>

      {myTeam ? <Roster team={myTeam} /> : <WeeklyPog />}

      <section className="home-sec">
        <div className="sec-head">
          <h2 className="h-section">{t('home.upcoming')}</h2>
          <div className="home-sec-right">
            {myTeam && (
              <button type="button" className={'home-filter' + (!showAll ? ' on' : '')} onClick={() => setShowAll(false)}>{myTeam.abbr}</button>
            )}
            <button type="button" className={'home-filter' + (showAll || !myTeam ? ' on' : '')} onClick={() => setShowAll(true)}>{t('common.all')}</button>
          </div>
        </div>
        <div className="home-matches">
          {homeMatches(showAll ? null : myTeam?.id).map((m) => <MatchRow key={m.id} m={m} showDate />)}
        </div>
      </section>

      <section className="home-sec">
        <SectionHead title={t('home.notice')} more={t('common.more')} to="/home/notice" />
        <div className="h-scroll home-events">
          {EVENTS.filter((e) => (!myTeam && !e.teamOnly) || (myTeam && e.team === myTeam.id) || (myTeam && !e.teamOnly && !EVENTS.some((x) => x.team === myTeam.id))).map((e) => (
            <EventCard key={e.id} e={e} />
          ))}
        </div>
      </section>

      <section className="home-sec">
        <Link to="/home/guide" className="home-guide">
          <img className="home-guide-art" src={img('places/lolpark.webp')} alt="" />
          <div className="home-guide-cap">
            <div>
              <b>{t('home.guideTitle')}</b>
              <small>{t('home.guideDesc')}</small>
            </div>
            <span className="home-guide-go"><Icon name="chevron" size={16} stroke={2.4} /></span>
          </div>
        </Link>
      </section>
    </main>
  )
}

function LastResult({ teamId }) {
  const { state, t } = useApp()
  // 응원팀의 지난 경기가 없으면 리그 최근 경기를 보여줘요
  const own = lastMatch(teamId)
  const m = own || lastMatch(null)
  if (!m) return null
  const A = teamById(m.a)
  const B = teamById(m.b)
  const winA = m.score[0] > m.score[1]
  const label = teamId && own
    ? t('home.lastOf', { team: teamById(teamId).abbr, date: `${md(m.date)} (${weekday(m.date, state.lang)})`, n: m.sets.length })
    : `${md(m.date)} (${weekday(m.date, state.lang)})`
  return (
    <div className="home-result">
      <p className="home-result-label">{label}</p>
      <div className="home-score">
        <div className={'home-score-team' + (winA ? '' : ' lose')}>
          <span className="home-logo"><TeamLogo id={A.id} size={44} /></span>
          <b>{A.abbr}</b>
          {winA && <span className="home-win">WIN</span>}
        </div>
        <div className="home-score-num num">
          <span>{m.score[0]}</span>
          <i>:</i>
          <span className="lose">{m.score[1]}</span>
        </div>
        <div className={'home-score-team' + (winA ? ' lose' : '')}>
          <span className="home-logo"><TeamLogo id={B.id} size={44} /></span>
          <b>{B.abbr}</b>
          {!winA && <span className="home-win">WIN</span>}
        </div>
      </div>
      <div className="home-sets">
        {m.sets.map((w, i) => (
          <div key={i} className={w === (winA ? m.a : m.b) ? '' : 'dim'}>
            <small>{t('match.setN', { n: i + 1 })}</small>
            <b>{teamById(w).abbr}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

function PlayerCard({ p, to }) {
  const team = teamById(p.team)
  const dark = mix(team.color, '#000000', 0.88)
  return (
    <Link to={to} className="home-pcard" style={{ background: `linear-gradient(180deg, ${team.color} 0%, ${mix(team.color, '#000000', 0.45)} 60%, ${dark} 100%)` }}>
      <PlayerPhoto id={p.id} team={p.team} label={p.nick} style={{ position: 'absolute', inset: '0 0 30px', background: 'transparent' }} />
      <div className="home-pcard-cap" style={{ background: `linear-gradient(180deg, transparent, ${dark} 55%)` }}>
        <small>{team.abbr} · {p.pos}</small>
        <b className={p.nick.length > 7 ? 'long' : ''}>{p.nick.toUpperCase()}</b>
      </div>
    </Link>
  )
}

function Roster({ team }) {
  const { t, L } = useApp()
  const list = playersOf(team.id)
  return (
    <section className="home-sec">
      <div className="sec-head">
        <div>
          <h2 className="h-section">{t('home.roster', { team: L(team.name) })}</h2>
          <p className="home-sub">{t('home.rosterSeason')}</p>
        </div>
        <Link className="more" to={`/team/${team.id}`}>{t('common.all')} ›</Link>
      </div>
      <div className="h-scroll">
        {list.length ? list.map((p) => <PlayerCard key={p.id} p={p} to={`/team/${team.id}/player/${p.id}`} />) : <p className="home-empty">{t('team.rosterSoon')}</p>}
      </div>
    </section>
  )
}

function WeeklyPog() {
  const { t } = useApp()
  return (
    <section className="home-sec">
      <SectionHead title={t('home.pog')} />
      <div className="h-scroll">
        {POG.map((id) => {
          const p = playerById(id)
          return <PlayerCard key={id} p={p} to={`/team/${p.team}/player/${p.id}`} />
        })}
        <Link to="/team" className="home-pick">
          <span className="home-pick-plus"><Icon name="plus" size={20} stroke={2.4} /></span>
          <b>{t('home.pickTeam')}</b>
        </Link>
      </div>
    </section>
  )
}

function EventCard({ e }) {
  const { state, t, L } = useApp()
  const team = teamById(e.team)
  // 시안: 팀 선택 시에는 사진 카드, 팀 미선택 시에는 날짜 카드
  const photo = state.teamId ? e.img : null
  const meta =
    e.state === 'apply' ? t('home.evApply', { d: e.d }) : e.state === 'soon' ? t('home.evSoon', { d: e.d }) : t('home.evNews', { n: e.ago })
  return (
    <Link to="/home/notice" className="home-ev">
      <div className="home-ev-thumb" style={{ background: photo ? `#000 url(${img(photo)}) center / cover` : team.color }}>
        <span className="home-ev-logo"><TeamLogo id={team.id} size={24} light /></span>
        {!photo && <b className="home-ev-date">{e.date}</b>}
      </div>
      <div className="home-ev-cap">
        <b>{L(e.title)}</b>
        <small>{meta}</small>
      </div>
    </Link>
  )
}
