// 경기 상세: 예정 경기(맞대결·최근 5경기·예상 라인업) · 종료 경기(경기 결과·세트 결과·POG) · 진행 중
import { Link, useParams, Navigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { playerById } from '../../data/players.js'
import { matchById, rankOf, recordOf, H2H, LINEUP, resultOf } from '../../data/matches.js'
import { PageHeader } from '../../components/Layout.jsx'
import { TeamLogo, PlayerPhoto, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { hm, longDate, dday } from '../../time.js'
import './detail.css'

const POS5 = ['TOP', 'JGL', 'MID', 'BOT', 'SUP']

export default function MatchDetail() {
  const { matchId } = useParams()
  const { state, t, L, toggleAlert, showToast } = useApp()
  const m = matchById(matchId)
  // 종료 경기: 시안 '종료 경기 정보' 화면 그대로 (접기 없음)
  const open = true
  if (!m) return <Navigate to="/match" replace />
  const A = teamById(m.a)
  const B = teamById(m.b)
  const done = m.status === 'done'
  const live = m.status === 'live'
  const winA = done && m.score[0] > m.score[1]
  const res = resultOf(m)
  const on = state.alerts[m.id]
  const teamLine = (id) => {
    const r = recordOf(id)
    return t('detail.rankLine', { n: rankOf(id), w: r.w, l: r.l })
  }
  const onAlert = () => {
    toggleAlert(m.id)
    if (!on) showToast(t('alert.matchOn'), `${A.abbr} vs ${B.abbr} · ${hm(m.date, state.lang, state.timeMode)}`)
  }

  return (
    <main className="md page-enter">
      <section className="md-hero top-grad">
        <PageHeader title={t('detail.title')} share />
        <p className="md-stage">2026 LCK {L(m.stage.long || m.stage)} · {done ? longDate(m.date, state.lang) : 'LoL PARK'}</p>
        <div className="md-vs">
          <div className={'md-team' + (done && !winA ? ' lose' : '')}>
            <span className="md-logo"><TeamLogo id={A.id} size={44} optical /></span>
            <b>{A.abbr}</b>
            {done && winA ? <span className="md-chip white">WIN</span> : <small>{teamLine(A.id)}</small>}
          </div>
          <div className="md-mid">
            {done || live ? (
              <>
                <div className="md-score num"><b>{m.score[0]}</b><i>:</i><b className={live ? '' : 'sub'}>{m.score[1]}</b></div>
                {live ? (
                  <Link to="/watch" className="md-chip live"><span className="live-dot" />LIVE · {t('detail.watch')}</Link>
                ) : open ? (
                  <span className="md-chip ghost">{t('detail.ended')}</span>
                ) : (
                  <Link to="/watch?tab=highlight" className="md-chip ghost">▶ {t('match.replay')}</Link>
                )}
              </>
            ) : (
              <>
                <b className="md-time">{hm(m.date, state.lang, state.timeMode)}</b>
                <small>{longDate(m.date, state.lang, state.timeMode)}</small>
                <span className="md-chip white">{dday(m.date) === 0 ? 'D-DAY' : `D-${dday(m.date)}`}</span>
              </>
            )}
          </div>
          <div className={'md-team' + (done && winA ? ' lose' : '')}>
            <span className="md-logo"><TeamLogo id={B.id} size={44} optical /></span>
            <b>{B.abbr}</b>
            {done && !winA ? <span className="md-chip white">WIN</span> : <small>{teamLine(B.id)}</small>}
          </div>
        </div>
        {res && open && <p className="md-total"><span>{t('detail.totalTime', { time: t('detail.hmin', { h: res.time.split(':')[0], m: Number(res.time.split(':')[1]) }) })}</span></p>}
        {!done && !live && (
          <div className="md-actions">
            <button className={'btn btn-block ' + (on ? 'btn-point' : 'btn-ghost')} onClick={onAlert} aria-pressed={!!on}>
              <Icon name="bell" size={18} /> {on ? t('alert.on') : t('detail.alert')}
            </button>
          </div>
        )}
      </section>

      <div className="md-body">
        {done && res && (
          <>
            <section className="md-sec">
              <div className="md-head">
                <h2>{t('detail.result')}</h2>
                <small>{t('detail.resultNote', { n: res.sets.length })}</small>
              </div>
              {open && (
                <div className="md-card md-totals">
                  {res.totals.map((x) => (
                    <div key={x.key}><b>{x.a}</b><span>{t(`stat.${x.key}`)}{x.key === 'kills' ? ` (${t('detail.sum', { n: res.sets.length })})` : ''}</span><b className="sub">{x.b}</b></div>
                  ))}
                </div>
              )}
            </section>
            <section className="md-sec">
              <div className="md-head"><h2>{t('detail.sets')}</h2></div>
              <div className="md-card md-sets">
                {res.sets.map((st, i) => (
                  <div key={i} className="md-set">
                    <b>SET {i + 1}</b>
                    <span className="md-mini" aria-label={t('detail.won', { team: teamById(st.winner).abbr })}><TeamLogo id={st.winner} size={18} optical /></span>
                  </div>
                ))}
              </div>
            </section>
            {res.pog && (open ? (
              <Link to={`/team/${playerById(res.pog.player).team}/player/${res.pog.player}`} className="md-pog">
                <small>pog</small>
                <b>{playerById(res.pog.player).nick}</b>
                <span>{playerById(res.pog.player).pos} · {t('match.setN', { n: res.pog.set })} POG · KDA {res.pog.kda}</span>
              </Link>
            ) : (
              <div className="md-head md-pogline">
                <h2>POG</h2>
                <span>{playerById(res.pog.player).nick} ({teamById(playerById(res.pog.player).team).abbr}) · {t('match.setN', { n: res.pog.set })}</span>
              </div>
            ))}
          </>
        )}
        {done && !res && <p className="md-none">{t('detail.noDetail')}</p>}

        {!done && (
          <>
            {H2H[m.id] && (
              <section className="md-sec">
                <div className="md-head"><h2>{t('detail.h2h')}</h2></div>
                <div className="md-card md-h2h">
                  {H2H[m.id].map((h) => (
                    <div key={h.date}>
                      <span><b>{h.date}</b><small>{L(h.stage)}</small></span>
                      {/* 팀 이름 대신 로고만 */}
                      {/* 진 팀 로고는 흐리게 */}
                      <span className="md-h2h-s">
                        <span className={h.a < h.b ? 'lose' : ''}><TeamLogo id={A.id} size={24} optical /></span>
                        <b>{h.a} : {h.b}</b>
                        <span className={h.b < h.a ? 'lose' : ''}><TeamLogo id={B.id} size={24} optical /></span>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
            <section className="md-sec">
              <div className="md-head"><h2>{t('detail.recent5')}</h2></div>
              <div className="md-card md-forms">
                {[A, B].map((tm) => (
                  <div key={tm.id} className="md-formrow">
                    <span className="md-mini lg"><TeamLogo id={tm.id} size={22} optical /></span>
                    <span className="md-formname"><b>{tm.abbr}</b><small>{teamLine(tm.id)}</small></span>
                  </div>
                ))}
              </div>
            </section>
            {LINEUP[m.id] && (
              <section className="md-sec">
                <div className="md-head"><h2>{t('detail.lineup')}</h2><small>{t('detail.lineupNote')}</small></div>
                <div className="md-card md-lineup">
                  <div className="md-lu-head"><span>{A.abbr}</span><span>{B.abbr}</span></div>
                  {POS5.map((p, i) => {
                    const pa = playerById(LINEUP[m.id].a[i])
                    const pb = playerById(LINEUP[m.id].b[i])
                    return (
                      <div key={p} className="md-lu-row">
                        <span className="md-lu-l">{pa && <PlayerPhoto id={pa.id} team={pa.team} style={{ width: 36, height: 36, flex: 'none', borderRadius: 18, background: A.color }} />}<b>{pa ? pa.nick : 'TBD'}</b></span>
                        <span className="md-lu-pos">{p}</span>
                        <span className="md-lu-r"><b className={pb ? '' : 'tbd'}>{pb ? pb.nick : 'TBD'}</b></span>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}
            {!H2H[m.id] && !LINEUP[m.id] && <p className="md-none">{t('detail.soon')}</p>}
          </>
        )}
      </div>
    </main>
  )
}
