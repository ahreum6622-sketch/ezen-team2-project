// 선수 상세: 같은 팀 선수 이동 · 다음 경기 · 프로필 · 시즌 기록 · 주요 챔피언 · 최근 경기 · 커리어 · 소속팀 바로가기
import { Link, useParams, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { playerById, playersOf, PLAYER_DETAIL } from '../../data/players.js'
import { nextMatch, rankOf, recordOf } from '../../data/matches.js'
import { themeVars, mix } from '../../theme.js'
import { PageHeader } from '../../components/Layout.jsx'
import { TeamLogo, PlayerPhoto, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { md, weekday, hm } from '../../time.js'
import './player.css'

export default function PlayerDetail() {
  const { teamId, playerId } = useParams()
  const { state, t, L, toggleAlert, showToast } = useApp()
  const p = playerById(playerId)
  const team = teamById(teamId)
  const [careerAll, setCareerAll] = useState(false)
  if (!p || !team) return <Navigate to="/team" replace />
  const mates = playersOf(team.id)
  const d = PLAYER_DETAIL[p.id]
  const nm = nextMatch(team.id)
  const opp = nm ? teamById(nm.a === team.id ? nm.b : nm.a) : null
  const on = nm && state.alerts[nm.id]
  const rec = recordOf(team.id)

  const onAlert = () => {
    toggleAlert(nm.id)
    if (!on) showToast(t('alert.matchOn'), `${team.abbr} vs ${opp.abbr} · ${md(nm.date)} ${hm(nm.date, state.lang, state.timeMode)}`)
  }

  return (
    <main className="pd page-enter" style={themeVars(team)}>
      <section className="pd-hero" style={{ background: `linear-gradient(180deg, ${mix(team.color, '#000000', 0.15)}, ${mix(team.color, '#000000', 0.7)} 75%, var(--bg))` }}>
        <PageHeader round share />
        <span className="pd-bg-abbr num" aria-hidden="true">{team.abbr}</span>
        <PlayerPhoto id={p.id} team={team.id} label={p.nick} className="pd-photo" style={{ background: 'transparent' }} />
        <div className="pd-name">
          <small>{team.abbr} · {p.pos}</small>
          <h1 className="num">{p.nick.toUpperCase()}</h1>
          <p>{p.ko}</p>
        </div>
      </section>

      <div className="pd-body">
        {mates.length > 1 && (
          <section className="pd-sec">
            <div className="pd-head">
              <h2>{t('player.squad', { team: L(team.name) })}</h2>
              <span className="pd-count">{mates.findIndex((m) => m.id === p.id) + 1} / {mates.length}</span>
            </div>
            <div className="pd-mates">
              {mates.map((m) => (
                <Link key={m.id} to={`/team/${team.id}/player/${m.id}`} replace className={'pd-mate' + (m.id === p.id ? ' on' : '')} aria-current={m.id === p.id ? 'page' : undefined}>
                  <PlayerPhoto id={m.id} team={team.id} style={{ width: '100%', height: 70, borderRadius: 4 }} />
                  <small>{m.pos}</small>
                  <b>{m.nick.toUpperCase()}</b>
                  <i />
                </Link>
              ))}
            </div>
          </section>
        )}

        {nm && (
          <section className="pd-sec">
            <div className="pd-head">
              <h2>{t('player.nextMatch', { team: L(team.name) })}</h2>
              <Link to="/match?seg=schedule" className="pd-link">{t('player.allSchedule')} ›</Link>
            </div>
            <div className="pd-next">
              <div>
                <b className="num">{md(nm.date)}</b>
                <small>{weekday(nm.date, state.lang)} · {hm(nm.date, state.lang, state.timeMode)} {state.timeMode === 'kst' ? 'KST' : ''}</small>
              </div>
              <div className="pd-next-vs">
                <TeamLogo id={team.id} size={26} />
                <b>{team.abbr}</b>
                <span>VS</span>
                <b>{opp.abbr}</b>
                <TeamLogo id={opp.id} size={26} />
              </div>
            </div>
            <p className="pd-next-place">LoL PARK · {L(nm.stage)}</p>
            <div className="pd-btns">
              <button className={'btn ' + (on ? 'btn-ghost' : 'btn-point')} onClick={onAlert} aria-pressed={!!on}>
                <Icon name="bell" size={16} /> {on ? t('alert.on') : t('player.alertMatch')}
              </button>
              <Link to={`/match/${nm.id}`} className="btn btn-line">{t('player.matchInfo')} ›</Link>
            </div>
          </section>
        )}

        <section className="pd-sec">
          <h2 className="pd-h">{t('player.profile')}</h2>
          <dl className="pd-profile">
            <div><dt>{t('player.position')}</dt><dd>{t(`pos.${p.pos}`)}</dd></div>
            {d && <div><dt>{t('player.birth')}</dt><dd>{d.birth}</dd></div>}
            {d && <div><dt>{t('player.debut')}</dt><dd><small>{d.debut.team}</small>{d.debut.year}</dd></div>}
            <div><dt>{t('player.team')}</dt><dd>{d && <small>{d.since} – {t('player.now')}</small>}{L(team.name)}</dd></div>
            {d && <div><dt>{t('player.nation')}</dt><dd className="sm">{L(d.nation)}</dd></div>}
          </dl>
        </section>

        {d ? (
          <>
            <section className="pd-sec">
              <div className="pd-head">
                <h2>{t('player.seasonStats')}</h2>
                <span className="pd-drop">2026 <small>{t('player.season')}</small></span>
              </div>
              <div className="pd-stats">
                {d.stats.map((s) => (
                  <div key={s.key}>
                    <small>{t(`stat.${s.key}`)}</small>
                    <b>{s.value}{s.unit ? t('unit.times') : ''}</b>
                    <em>{s.rank.pos === 'LEAGUE' ? t('stat.leagueRank', { n: s.rank.n }) : t('stat.posRank', { pos: s.rank.pos, n: s.rank.n })}</em>
                  </div>
                ))}
              </div>
            </section>

            <section className="pd-sec">
              <div className="pd-head">
                <h2>{t('player.champs')}</h2>
                <span className="pd-note">{t('player.champsNote')}</span>
              </div>
              <table className="pd-table">
                <thead>
                  <tr><th>{t('player.champ')}</th><th>{t('player.games')}</th><th>KDA</th><th>{t('player.winRate')}</th></tr>
                </thead>
                <tbody>
                  {d.champs.map((c) => (
                    <tr key={c.name.en}>
                      <td><img className="pd-champ" src={img(`champs/${c.id}.png`)} alt="" />{L(c.name)}</td>
                      <td>{c.games}</td>
                      <td>{c.kda}</td>
                      <td><b>{c.win}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="pd-sec">
              <div className="pd-head">
                <h2>{t('player.recent')}</h2>
                <span className="pd-note">{t('player.recentNote')}</span>
              </div>
              <ul className="pd-recent">
                {d.recent.map((r) => {
                  const vs = teamById(r.vs)
                  const row = (
                    <>
                      <span className={'pd-res' + (r.win ? ' w' : '')}>{r.win ? t('player.w') : t('player.l')}</span>
                      <TeamLogo id={vs.id} size={28} />
                      <span className="pd-recent-info">
                        <b>{vs.abbr}</b>
                        <small>{md(r.date)} ({weekday(r.date, state.lang)})</small>
                      </span>
                      <b className={'pd-recent-score num' + (r.win ? '' : ' l')}>{r.score}</b>
                      <span className="pd-recent-kda">{r.kda}</span>
                      <Icon name="chevron" size={16} />
                    </>
                  )
                  return (
                    <li key={r.date}>
                      {r.match ? <Link to={`/match/${r.match}`} className="pd-recent-row">{row}</Link> : <div className="pd-recent-row">{row}</div>}
                    </li>
                  )
                })}
              </ul>
            </section>

            <section className="pd-sec">
              <div className="pd-head">
                <h2>{t('player.career')}</h2>
                <span className="pd-note">{t('player.careerNote')}</span>
              </div>
              <div className="pd-titles">
                <div><b className="num">{d.titles.worlds}</b><small>{t('player.worldsWin')}</small></div>
                <div><b className="num">{d.titles.msi}</b><small>{t('player.msiWin')}</small></div>
                <div><b className="num">{d.titles.lck}</b><small>{t('player.lckWin')}</small></div>
              </div>
              <ol className="pd-career">
                {(careerAll ? d.career : d.career.slice(0, 3)).map((y) => (
                  <li key={y.year}>
                    <b className="pd-year">{y.year}</b>
                    <span className="pd-rail"><i /></span>
                    <ul>
                      {y.items.map((it, i) => (
                        <li key={i}>
                          <span className={'pd-tag ' + it.type}>{t(`player.${it.type}`)}</span>
                          {L(it.text)}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
              {d.career.length > 3 && (
                <button className="pd-morebtn" onClick={() => setCareerAll((v) => !v)}>
                  {careerAll ? t('common.fold') : t('player.careerAll')}
                </button>
              )}
            </section>
          </>
        ) : (
          <p className="pd-soon">{t('player.statsSoon')}</p>
        )}
      </div>

      <section className="pd-team" style={{ background: `linear-gradient(180deg, ${team.color}52, ${team.color}0f)` }}>
        <div className="pd-team-top">
          <TeamLogo id={team.id} size={44} />
          <div>
            <b className="num">{team.abbr}</b>
            <small>{t('player.teamLine', { rank: rankOf(team.id), w: rec.w, l: rec.l })}</small>
          </div>
        </div>
        <Link to={`/team/${team.id}`} className="pd-team-btn">{t('team.page')} ›</Link>
      </section>
    </main>
  )
}
