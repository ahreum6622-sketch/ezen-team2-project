// 경기 탭: 순위 · 일정 · 예매
import { useState, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { TEAMS, teamById } from '../../data/teams.js'
import { PLAYER_RANK, playerById, playersOf, pointRank, POS } from '../../data/players.js'
import { STANDINGS, MATCHES, matchesOn, matchById, TICKETS } from '../../data/matches.js'
import { TopBar, Segment } from '../../components/Layout.jsx'
import { MatchCard } from '../../components/Match.jsx'
import { TeamLogo, PlayerPhoto } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { TODAY, addDays, weekday, monthTitle, md, hm, longDate, zoneLabel } from '../../time.js'
import { activeTeam } from '../../theme.js'
import './match.css'

// 순위 화면에서는 BOT 을 시안처럼 AD 로 보여줘요
const posLabel = (p) => (p === 'BOT' ? 'AD' : p)
// 소속 표시는 짧게 (KT 롤스터 → KT)
const SHORT = { kt: 'KT', bfx: 'BFX' }

export default function MatchMain() {
  const { t } = useApp()
  const [sp, setSp] = useSearchParams()
  const seg = sp.get('seg') || 'rank'
  return (
    <main className="mt page-enter">
      <section className="mt-top top-grad">
        <TopBar title={t('tab.match')} />
        <Segment
          items={[{ id: 'rank', label: t('match.rank') }, { id: 'schedule', label: t('match.schedule') }, { id: 'ticket', label: t('match.ticket') }]}
          value={seg}
          onChange={(v) => setSp({ seg: v }, { replace: true })}
        />
      </section>
      {seg === 'rank' && <Rank />}
      {seg === 'schedule' && <Schedule />}
      {seg === 'ticket' && <Tickets />}
    </main>
  )
}

/* ── 순위 ── */
function Rank() {
  const { state, t } = useApp()
  const [type, setType] = useState('team')
  const [q, setQ] = useState('')
  const [pos, setPos] = useState('ALL')
  const my = activeTeam(state)
  return (
    <div className="mt-body">
      <div className="mt-filters">
        <Segment small items={[{ id: 'team', label: t('match.team') }, { id: 'player', label: t('match.player') }]} value={type} onChange={(v) => { setType(v); setQ('') }} />
        {type === 'team' && my && <MyTeamCard team={my} />}
        {type === 'player' && (
          <div className="mt-pos h-scroll">
            {['ALL', ...POS].map((p) => (
              <button key={p} className={'chip' + (pos === p ? ' on' : '')} onClick={() => setPos(p)} aria-pressed={pos === p}>
                {p === 'ALL' ? t('common.all') : posLabel(p)}
              </button>
            ))}
          </div>
        )}
        <label className="mt-search">
          <Icon name="search" size={18} />
          <span className="sr-only">{type === 'team' ? t('match.searchTeam') : t('match.searchPlayer')}</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={type === 'team' ? t('match.searchTeam') : t('match.searchPlayer')} />
        </label>
        {type === 'player' && my && <TeamPoints team={my} />}
      </div>
      {type === 'team' ? <TeamRank q={q} grouped={!!my} /> : <PlayerRank q={q} pos={pos} />}
    </div>
  )
}

// 시안: 내 팀 카드 (팀 모드에서만)
function MyTeamCard({ team }) {
  const { t, L } = useApp()
  const g = STANDINGS.legend.some((r) => r.team === team.id) ? 'legend' : 'rise'
  const rows = STANDINGS[g]
  const r = rows.find((x) => x.team === team.id)
  const n = rows.indexOf(r) + 1
  const ref = n === 1 ? rows[1] : rows[0]
  const gap = Math.abs(ref.w - r.w)
  return (
    <Link to={`/team/${team.id}`} className="mt-my">
      <small className="mt-my-label">{t('match.myTeamGroup', { g: g.toUpperCase() })}</small>
      <div className="mt-my-row">
        <b className="mt-my-n">{n}</b>
        <div>
          <span className="mt-my-team"><TeamLogo id={team.id} size={26} optical /><b>{team.abbr}</b></span>
          <p className="mt-my-rec">{t('match.recordLine', { w: r.w, l: r.l, d: r.diff, r: r.rate })}</p>
          <small className="mt-my-gap">{t(n === 1 ? 'match.gapNext' : 'match.gapTop', { team: L(teamById(ref.team).name), n: gap })}</small>
        </div>
      </div>
    </Link>
  )
}

// 시안: '{팀} 선수 포인트' (팀 모드에서만)
function TeamPoints({ team }) {
  const { t } = useApp()
  const list = playersOf(team.id)
    .map((p) => ({ p, r: PLAYER_RANK.find((x) => x.id === p.id) }))
    .filter((x) => x.r)
    .sort((a, b) => b.r.points - a.r.points)
  return (
    <section className="mt-tp">
      <h3><TeamLogo id={team.id} size={18} optical /> {t('match.teamPoints', { team: team.abbr })}</h3>
      <div className="mt-tp-row">
        {list.map(({ p, r }) => (
          <Link key={p.id} to={`/team/${team.id}/player/${p.id}`} className="mt-tp-p">
            <PlayerPhoto id={p.id} team={team.id} style={{ width: 46, height: 46, borderRadius: 23 }} />
            <b>{p.nick}</b>
            <small>{posLabel(p.pos)} · {t('match.rankN', { n: pointRank(p.id) })}</small>
            <em>{r.points}</em>
          </Link>
        ))}
      </div>
    </section>
  )
}

function TeamRank({ q, grouped }) {
  const { t, L } = useApp()
  const [open, setOpen] = useState({})
  const match = (r) => {
    const tm = teamById(r.team)
    const s = q.trim().toLowerCase()
    return !s || [tm.abbr, ...Object.values(tm.name), ...Object.values(tm.fullName)].some((x) => x.toLowerCase().includes(s))
  }
  return (
    <div className="mt-groups">
      {Object.entries(STANDINGS).map(([g, rows]) => {
        const list = rows.filter(match)
        const show = q || open[g] ? list : list.slice(0, 3)
        if (!list.length) return null
        return (
          <section key={g} className="mt-group">
            <div className="mt-group-head">
              <h2 className="mt-group-title"><span className="num">{g.toUpperCase()}</span>{grouped && <small>{t('match.group')}</small>}</h2>
              {grouped && <span className="mt-group-sub">{t(g === 'legend' ? 'match.upper' : 'match.lower', { n: rows.length })}</span>}
            </div>
            <div className="mt-thead">
              <span>{t('match.teamRank')}</span><span>{t('match.w')}</span><span>{t('match.l')}</span><span className="hl">{t('match.diff')}</span><span>{t('match.rate')}</span>
            </div>
            <ol className="mt-rows">
              {show.map((r) => {
                const tm = teamById(r.team)
                return (
                  <li key={r.team}>
                    <Link to={`/team/${tm.id}`} className="mt-row">
                      <span className="mt-row-team">
                        <b className="mt-n">{rows.indexOf(r) + 1}</b>
                        <TeamLogo id={tm.id} size={30} optical />
                        <span>{SHORT[tm.id] || L(tm.name)}</span>
                      </span>
                      <span className="soft">{r.w}</span><span className="soft">{r.l}</span><span>{r.diff}</span><span className="soft">{r.rate}</span>
                    </Link>
                  </li>
                )
              })}
            </ol>
            {!q && list.length > 3 && (
              <button className="mt-all" onClick={() => setOpen((o) => ({ ...o, [g]: !o[g] }))} aria-expanded={!!open[g]}>
                {open[g] ? t('common.fold') : t('match.seeAll')} <Icon name="down" size={14} style={{ transform: open[g] ? 'rotate(180deg)' : 'none' }} />
              </button>
            )}
          </section>
        )
      })}
    </div>
  )
}

function PlayerRank({ q, pos }) {
  const { state, t, L } = useApp()
  const [all, setAll] = useState(false)
  const s = q.trim().toLowerCase()
  // TOP 5 카드: 고른 포지션 선수끼리 1~5위 (포인트가 같으면 같은 순위)
  const pool = PLAYER_RANK.map((r) => ({ ...r, p: playerById(r.id) })).filter((r) => pos === 'ALL' || r.p.pos === pos)
  const ranked = pool.map((r) => ({ ...r, n: pool.filter((x) => x.points > r.points).length + 1 }))
  // 개인 순위 목록은 그 포지션 선수만 뽑아서 전체 순위 숫자로 보여줘요
  const rows = pool.map((r) => ({ ...r, n: pointRank(r.id) })).filter((r) => !s || r.p.nick.toLowerCase().includes(s) || r.p.ko.includes(s))
  const top = ranked.slice(0, 5)
  const mine = state.teamId
  return (
    <div className="mt-groups">
      {pos !== 'ALL' && !s && (
        <section className="mt-top5">
          <h2 className="h-sub">TOP 5</h2>
          <div className="mt-top5-row">
            {top.map((r) => {
              const tm = teamById(r.p.team)
              const isMine = mine && r.p.team === mine
              return (
                <Link key={r.id} to={`/team/${tm.id}/player/${r.id}`} className={'mt-pc' + (isMine ? ' mine' : '')}>
                  <b className="mt-pc-n">{r.n}</b>
                  <span className="mt-pc-photo">
                    <PlayerPhoto id={r.id} team={tm.id} style={{ width: 96, height: 96, borderRadius: 48, background: '#141416' }} />
                    <span className="mt-pc-badge"><TeamLogo id={tm.id} size={22} /></span>
                  </span>
                  <span className="mt-pc-name"><b>{r.p.nick}</b><small>{posLabel(r.p.pos)}</small></span>
                  <span className="mt-pc-pt"><small>{t('match.points')}</small><b>{r.points}</b></span>
                </Link>
              )
            })}
          </div>
        </section>
      )}
      <section className="mt-group">
        <h2 className="h-sub">{t('match.personal')}</h2>
        <div className="mt-thead p">
          <span>{t('match.player')}</span><span>{t('match.club')}</span><span className="hl">{t('match.points')}</span>
        </div>
        <ol className="mt-rows">
          {(all ? rows : rows.slice(0, 3)).map((r) => {
            const tm = teamById(r.p.team)
            return (
              <li key={r.id}>
                <Link to={`/team/${tm.id}/player/${r.id}`} className="mt-row p">
                  <span className="mt-row-team">
                    <b className="mt-n sm">{r.n}</b>
                    <PlayerPhoto id={r.id} team={tm.id} style={{ width: 38, height: 38, flex: 'none', borderRadius: 19, background: 'color-mix(in srgb, var(--point) 55%, #111)' }} />
                    <span className="mt-pname"><b>{r.p.nick}</b><small>{posLabel(r.p.pos)} · KDA {r.kda}</small></span>
                  </span>
                  <span className="mt-club"><TeamLogo id={tm.id} size={20} optical /><small>{SHORT[tm.id] || L(tm.name)}</small></span>
                  <span className="mt-pt">{r.points}</span>
                </Link>
              </li>
            )
          })}
          {!rows.length && <li className="mt-empty">{t('match.noResult')}</li>}
        </ol>
        {rows.length > 3 && (
          <button className="mt-all" onClick={() => setAll((v) => !v)} aria-expanded={all}>
            {all ? t('common.fold') : t('match.seeAllPlayers')} <Icon name="down" size={14} style={{ transform: all ? 'rotate(180deg)' : 'none' }} />
          </button>
        )}
      </section>
    </div>
  )
}

/* ── 일정 ── */
// 좌우로 밀기(손가락·마우스): 왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전
function useSwipe(onPrev, onNext) {
  const st = useRef(null)
  const moved = useRef(false)
  const down = (x, y) => { st.current = { x, y }; moved.current = false }
  const up = (x, y) => {
    if (!st.current) return
    const dx = x - st.current.x
    const dy = y - st.current.y
    st.current = null
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      moved.current = true
      dx < 0 ? onNext() : onPrev()
    }
  }
  return {
    onTouchStart: (e) => down(e.touches[0].clientX, e.touches[0].clientY),
    onTouchEnd: (e) => up(e.changedTouches[0].clientX, e.changedTouches[0].clientY),
    onMouseDown: (e) => down(e.clientX, e.clientY),
    onMouseUp: (e) => up(e.clientX, e.clientY),
    // 밀고 난 뒤 손을 뗄 때 날짜가 눌리지 않게
    onClickCapture: (e) => { if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false } },
    // 링크·이미지를 끌 때 브라우저 기본 끌기가 밀기를 막지 않게
    onDragStart: (e) => e.preventDefault(),
    style: { touchAction: 'pan-y' },
  }
}

function Schedule() {
  const { state, set, t, L } = useApp()
  const [day, setDay] = useState(TODAY)
  // 팀 모드면 응원팀이 먼저 골라져 있어요
  const [team, setTeam] = useState(activeTeam(state)?.id || 'all')
  // 선택한 날 앞뒤로 일주일
  const start = addDays(day, -3)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  // 진한 날짜 = 지금 고른 팀(또는 전체)의 경기가 있는 날
  const list = matchesOn(day, team === 'all' ? null : team)
  const hasGame = (d) => matchesOn(d, team === 'all' ? null : team).length > 0
  const first = list[0]
  // 밀린 방향 (애니메이션용)
  const [dir, setDir] = useState('')
  const go = (n) => { setDir(n > 0 ? 'next' : 'prev'); setDay(addDays(day, n)) }
  const weekSwipe = useSwipe(() => go(-7), () => go(7))
  const daySwipe = useSwipe(() => go(-1), () => go(1))
  return (
    <div className="mt-sched">
      <div className="mt-month">
        <div className="mt-month-nav">
          <button onClick={() => go(-7)} aria-label={t('common.prev')}><Icon name="back" size={18} /></button>
          <h2>{monthTitle(day, state.lang)}</h2>
          <button onClick={() => go(7)} aria-label={t('common.next')}><Icon name="chevron" size={18} /></button>
        </div>
        <Segment small items={[{ id: 'kst', label: 'KST' }, { id: 'local', label: t('match.myTime') }]} value={state.timeMode} onChange={(v) => set({ timeMode: v })} />
      </div>
      <div key={`w-${day}`} className={'mt-days mt-slide ' + dir} role="tablist" {...weekSwipe}>
        {days.map((d) => (
          <button key={d} role="tab" aria-selected={d === day} className={'mt-day' + (d === day ? ' on' : '') + (hasGame(d) ? '' : ' off')} onClick={() => { setDir(d > day ? 'next' : 'prev'); setDay(d) }}>
            <small>{d === TODAY ? t('match.today') : weekday(`${d}T12:00`, state.lang)}</small>
            <b>{Number(d.slice(8))}</b>
          </button>
        ))}
      </div>
      <div className="mt-teamf h-scroll">
        <button className={'mt-tf' + (team === 'all' ? ' on' : '')} onClick={() => setTeam('all')}>{t('common.all')}</button>
        {TEAMS.map((tm) => (
          <button key={tm.id} className={'mt-tf' + (team === tm.id ? ' on' : '')} onClick={() => setTeam(tm.id)} aria-label={L(tm.name)} aria-pressed={team === tm.id}>
            <TeamLogo id={tm.id} size={22} />
          </button>
        ))}
      </div>
      <section key={`d-${day}`} className={'mt-daylist mt-slide ' + dir} {...daySwipe}>
        <div className="mt-daylist-head">
          <h2 className="h-sub">{t('match.games', { n: list.length })}</h2>
          {first && <span>{L(first.stage)} · LoL PARK</span>}
        </div>
        {list.length ? list.map((m) => <MatchCard key={m.id} m={m} />) : <p className="mt-empty">{t('match.noGames')}</p>}
      </section>
    </div>
  )
}

/* ── 예매 ── */
function Tickets() {
  const { state, t, L, toggleAlert, showToast } = useApp()
  // 팀 모드면 내 팀의 다음 경기, 아니면 리그 다음 예매
  const my = activeTeam(state)
  // 아직 예매가 안 열린 경기만 (경기 이틀 전 14:00 오픈 · 이미 예매 중인 경기는 제외)
  const openOf = (m) => (m.id === TICKETS.next.match ? TICKETS.next.open : `${addDays(m.date.slice(0, 10), -2)}T14:00`)
  const mine = my && MATCHES.find((m) => m.status === 'upcoming' && (m.a === my.id || m.b === my.id)
    && openOf(m).slice(0, 10) > TODAY && !TICKETS.list.some((x) => x.match === m.id && x.state === 'onsale'))
  const next = mine || matchById(TICKETS.next.match)
  const openAt = openOf(next)
  const A = teamById(next.a)
  const B = teamById(next.b)
  const key = `ticket:${next.id}`
  const on = state.alerts[key]
  return (
    <div className="mt-body tk">
      <section className="tk-card">
        <div className="tk-card-top">
          <div className="tk-card-head">
            <small>{t('ticket.nextOpen')}{mine ? ` · ${t('ticket.myTeam')}` : ''}</small>
            <span className="tk-sample">{t('ticket.sample')}</span>
          </div>
          <div className="tk-vs">
            <span className="tk-logo"><TeamLogo id={A.id} size={30} optical /></span>
            <b>{A.abbr}</b>
            <span className="tk-vs-t">VS</span>
            <b>{B.abbr}</b>
            <span className="tk-logo"><TeamLogo id={B.id} size={30} optical /></span>
          </div>
          <div className="tk-when">
            <p>{longDate(next.date, state.lang)} {hm(next.date, state.lang)} · LoL PARK</p>
            <small>{t('ticket.localLine', { date: longDate(next.date, state.lang, 'local'), time: hm(next.date, state.lang, 'local'), zone: zoneLabel(state.lang) })}</small>
          </div>
        </div>
        <div className="tk-cut" aria-hidden="true" />
        <div className="tk-card-bottom">
          <button
            className={'btn btn-block ' + (on ? 'btn-ghost' : 'btn-white')}
            onClick={() => {
              toggleAlert(key)
              if (!on) showToast(t('ticket.alertDone'), t('ticket.alertDoneSub', { time: `${md(openAt)} 13:50 KST` }))
            }}
            aria-pressed={!!on}
          >
            <Icon name="bell" size={18} /> {on ? t('ticket.alertSet') : t('ticket.alert10')}
          </button>
        </div>
      </section>

      <section className="tk-sec">
        <h2 className="h-sub">{t('ticket.sellers')}</h2>
        <div className="tk-sellers">
          <a href="https://nol.yanolja.com/ticket" target="_blank" rel="noreferrer"><b>NOL {t('ticket.ticketWord')} <Icon name="external" size={14} /></b><small>{t('ticket.domestic')}</small></a>
          <a href="https://world.nol.com" target="_blank" rel="noreferrer"><b>NOL World <Icon name="external" size={14} /></b><small>{t('ticket.global')}</small></a>
        </div>
      </section>

      <section className="tk-sec">
        <h2 className="h-sub">{t('ticket.schedule')}</h2>
        <ul className="tk-list">
          {TICKETS.list.map((x) => {
            const m = matchById(x.match)
            return (
              <li key={x.match} className={x.state === 'soldout' ? 'past' : ''}>
                <Link to={`/match/${m.id}`} className="tk-row">
                  <span className="tk-date"><b>{md(m.date, state.timeMode)}</b><small>{weekday(m.date, state.lang, state.timeMode)} {hm(m.date, state.lang, state.timeMode)}</small></span>
                  <span className="tk-match"><TeamLogo id={m.a} size={34} optical /><i>VS</i><TeamLogo id={m.b} size={34} optical /></span>
                  <span className={'tk-state ' + x.state}>
                    {x.state === 'onsale' ? t('ticket.onsale') : x.state === 'soldout' ? t('ticket.soldout') : t('ticket.opens', { date: md(x.open) })}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="tk-sec">
        <h2 className="h-sub">{t('ticket.guide')}</h2>
        <ol className="tk-steps">
          {[1, 2, 3].map((n) => (
            <li key={n}>
              <b className="num">0{n}</b>
              <span>{t(`ticket.step${n}`)}</span>
              <small>{t(`ticket.step${n}.d`)}</small>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
