// 팀 탭 메인
// - 라이트 팬(응원팀 없음/팀 테마 끔): 팀 고르기 화면 + 입덕 테스트 + 다가오는 경기 + LCK 순위
// - 팀 모드: 응원팀 선수 카드(누르면 뒤집혀서 시즌 기록) + 다가오는 경기 + 팀 굿즈 + LCK 순위
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { activeTeam, mix } from '../../theme.js'
import { TEAMS, teamById } from '../../data/teams.js'
import { playersOf, PLAYER_DETAIL } from '../../data/players.js'
import { ALL_STANDINGS, homeMatches, rankOf } from '../../data/matches.js'
import { goodsOf } from '../../data/goods.js'
import { TopIcons } from '../../components/Layout.jsx'
import { MatchRow } from '../../components/Match.jsx'
import { TeamLogo, PlayerPhoto, GoodsArt, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import './team.css'

export default function TeamMain() {
  const { state } = useApp()
  const team = activeTeam(state)
  return (
    <main className="tm page-enter">
      {team ? <TeamHero team={team} /> : <PickHero />}
      <Upcoming team={team} />
      {team && <TeamGoods team={team} />}
      <Standings />
    </main>
  )
}

function PickHero() {
  const { state, set, t, L } = useApp()
  const nav = useNavigate()
  const themeOff = state.teamId && !state.teamTheme
  const onPick = (id) => {
    if (themeOff) nav(`/team/${id}`)
    else set({ teamId: id, teamTheme: true })
  }
  return (
    <section className="tm-pick top-grad">
      <div className="tm-pick-top">
        <TopIcons />
      </div>
      <h1 className="tm-pick-mark num">LCK<i>·</i>2027</h1>
      <p className="tm-pick-title">{themeOff ? t('team.allTeams') : t('team.pickTitle')}</p>
      <p className="tm-pick-desc">{themeOff ? t('team.allTeamsDesc') : t('team.pickDesc')}</p>
      <ul className="tm-pick-grid">
        {TEAMS.map((tm) => (
          <li key={tm.id}>
            <button onClick={() => onPick(tm.id)} aria-label={L(tm.name)} className={state.teamId === tm.id ? 'mine' : ''}>
              <span className="tm-pick-logo"><TeamLogo id={tm.id} size={38} light /></span>
            </button>
          </li>
        ))}
      </ul>
      <Link to="/my/quiz" className="tm-quiz">
        <b>{t('team.quizTitle')}</b>
        <small>{t('team.quizDesc')} →</small>
      </Link>
    </section>
  )
}

function TeamHero({ team }) {
  const { t, L } = useApp()
  const players = playersOf(team.id)
  const [idx, setIdx] = useState(Math.min(2, Math.max(0, players.length - 1)))
  const [flipped, setFlipped] = useState(false)
  const cur = players[idx]
  const go = (d) => {
    setFlipped(false)
    setIdx((i) => (i + d + players.length) % players.length)
  }
  return (
    <section className="tm-hero" style={{ background: `linear-gradient(180deg, ${mix(team.color, '#000000', 0.2)} 0%, ${mix(team.color, '#000000', 0.75)} 55%, var(--bg) 100%)` }}>
      <div className="tm-hero-top">
        <span />
        <TopIcons />
      </div>
      <Link to={`/team/${team.id}`} className="tm-hero-logo" aria-label={t('team.page')}>
        {team.id === 't1' ? <img className="tm-hero-img" src={img('logos/t1-white.png')} alt={team.abbr} /> : <TeamLogo id={team.id} size={96} />}
      </Link>
      {cur ? (
        <>
          <div className="tm-hero-name">
            <small>{t(`pos.${cur.pos}`)} | {cur.ko}</small>
            <b>{cur.ko}</b>
            <small>{L(team.fullName)} · {t('team.season')}</small>
          </div>
          <div className="tm-cards">
            {players.length > 1 && (
              <button className="tm-card side left" onClick={() => go(-1)} aria-label={t('common.prev')} style={{ background: team.color }}>
                <PlayerPhoto id={players[(idx - 1 + players.length) % players.length].id} team={team.id} style={{ position: 'absolute', inset: '30px 0 0', background: 'transparent' }} />
                <span className="tm-card-pos">{players[(idx - 1 + players.length) % players.length].pos}</span>
              </button>
            )}
            <button className={'tm-card main' + (flipped ? ' flipped' : '')} onClick={() => setFlipped((f) => !f)} aria-label={t('team.flip')} style={{ '--c': team.color }}>
              <span className="tm-card-face front" style={{ background: team.color }}>
                <span className="tm-card-bigabbr">{team.abbr}</span>
                <PlayerPhoto id={cur.id} team={team.id} label={cur.nick} style={{ position: 'absolute', inset: '40px 0 44px', background: 'transparent' }} />
                <span className="tm-card-pos">{cur.pos}</span>
                <span className="tm-card-band">{team.abbr} {cur.nick.toUpperCase()}</span>
              </span>
              <span className="tm-card-face back">
                <span className="tm-card-pos dark">{cur.pos}</span>
                <b className="tm-back-title">{t('team.seasonStats')}</b>
                <CardStats id={cur.id} />
                <Link to={`/team/${team.id}/player/${cur.id}`} className="tm-back-more" onClick={(e) => e.stopPropagation()}>{t('common.more')} →</Link>
              </span>
            </button>
            {players.length > 1 && (
              <button className="tm-card side right" onClick={() => go(1)} aria-label={t('common.next')} style={{ background: team.color }}>
                <PlayerPhoto id={players[(idx + 1) % players.length].id} team={team.id} style={{ position: 'absolute', inset: '30px 0 0', background: 'transparent' }} />
                <span className="tm-card-pos">{players[(idx + 1) % players.length].pos}</span>
              </button>
            )}
          </div>
          <div className="tm-pager">
            {players.map((p, i) => <span key={p.id} className={i === idx ? 'on' : ''} />)}
          </div>
        </>
      ) : (
        <p className="tm-hero-empty">{t('team.rosterSoon')}</p>
      )}
    </section>
  )
}

function CardStats({ id }) {
  const { t } = useApp()
  const d = PLAYER_DETAIL[id]
  if (!d) return <span className="tm-back-none">{t('player.statsSoon')}</span>
  return (
    <span className="tm-back-grid">
      {d.stats.map((s) => (
        <span key={s.key}>
          <small>{t(`stat.${s.key}`)}</small>
          <b>{s.value}{s.unit ? t('unit.times') : ''}</b>
          <em>{s.rank.pos === 'LEAGUE' ? t('stat.leagueRank', { n: s.rank.n }) : t('stat.posRank', { pos: s.rank.pos, n: s.rank.n })}</em>
        </span>
      ))}
    </span>
  )
}

function Upcoming({ team }) {
  const { t } = useApp()
  const list = homeMatches(team?.id).slice(0, team ? 1 : 1)
  const live = homeMatches(null).find((m) => m.status === 'live')
  const show = team ? [list.find((m) => m.status === 'live') || list[0]] : [live || list[0]]
  return (
    <section className="tm-sec">
      <div className="sec-head">
        <h2 className="h-section">{t('home.upcoming')}</h2>
        <Link className="more" to="/match?seg=schedule">{t('common.all')}</Link>
      </div>
      <div className="tm-pad">{show.filter(Boolean).map((m) => <MatchRow key={m.id} m={m} showDate />)}</div>
    </section>
  )
}

function TeamGoods({ team }) {
  const { t, L } = useApp()
  const items = goodsOf(team.id).filter((g) => g.state === 'onsale' && g.price).slice(-2)
  return (
    <section className="tm-sec">
      <div className="sec-head">
        <h2 className="h-sub">{t('team.goods')}</h2>
        <Link className="more" to={`/team/${team.id}?tab=goods`}>{t('common.all')} ›</Link>
      </div>
      <div className="tm-pad tm-goods">
        {items.map((g) => (
          <Link key={g.id} to={`/goods/${g.id}`} className="tm-good">
            <span className="tm-good-img"><GoodsArt kind={g.kind} team={g.team} /></span>
            <span>
              {g.member && <small className="tm-member">{t('goods.member')}</small>}
              <b>{L(g.name)}</b>
              <em>{t('goods.price', { p: g.price.toLocaleString() })}</em>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Standings() {
  const { state, t, L } = useApp()
  const [more, setMore] = useState(false)
  const rows = more ? ALL_STANDINGS : ALL_STANDINGS.slice(0, 3)
  const mine = state.teamId
  return (
    <section className="tm-sec">
      <div className="sec-head">
        <h2 className="h-sub">{t('team.standings')}</h2>
        <span className="note">{t('team.seasonRegular')}</span>
      </div>
      <ol className="tm-rank tm-pad">
        {rows.map((r, i) => {
          const tm = teamById(r.team)
          return (
            <li key={r.team}>
              <span className="tm-rank-n">{i + 1}</span>
              <Link to={`/team/${tm.id}`} className="tm-rank-team">
                <span className="tm-rank-logo"><TeamLogo id={tm.id} size={30} /></span>
                <span>
                  <b>{L(tm.fullName)}{mine === tm.id && <em className="tm-cheer">{t('team.cheering')}</em>}</b>
                  <small>{t('team.record', { w: r.w, l: r.l, rate: r.rate })}</small>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
      <div className="tm-pad">
        <button className="tm-more" onClick={() => setMore((m) => !m)} aria-expanded={more}>
          {more ? t('common.fold') : t('team.moreRanks')}
          <Icon name="down" size={16} style={{ transform: more ? 'rotate(180deg)' : 'none' }} />
        </button>
      </div>
    </section>
  )
}

export { rankOf }
