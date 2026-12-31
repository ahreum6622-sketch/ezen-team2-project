import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTopBar } from '../../components/Layout.jsx'
import { TEAMS, teamCode } from '../team/stage/data/teams.js'
import './series-result.css'

const base = import.meta.env.BASE_URL

// 최근 경기와 선수별 기록은 각 팀의 경기 날짜 순서로 저장되어 있다.
function seriesStats(matches, team, day) {
  const index = matches.recent[team]?.findIndex(([date]) => date === day)
  if (index == null || index < 0) return []
  return Object.entries(matches.playerSeries[team] || {}).flatMap(([player, games]) =>
    games[index] ? [[player, ...games[index].split('/').map(Number)]] : []
  )
}

function TeamStats({ team, rows }) {
  if (!rows.length) return null
  const totals = [1, 2, 3].map(i => rows.reduce((sum, row) => sum + row[i], 0))
  return (
    <table>
      <caption>{TEAMS[team].ko}</caption>
      <thead><tr><th>선수</th><th>킬</th><th>데스</th><th>어시스트</th></tr></thead>
      <tbody>
        {rows.map(([name, kills, deaths, assists]) => (
          <tr key={name}><th scope="row">{name}</th><td>{kills}</td><td>{deaths}</td><td>{assists}</td></tr>
        ))}
      </tbody>
      <tfoot><tr><th>합계</th>{totals.map((n, i) => <td key={i}>{n}</td>)}</tr></tfoot>
    </table>
  )
}

export default function SeriesResult({ series }) {
  const navigate = useNavigate()
  useTopBar({ back: () => window.history.state?.idx ? navigate(-1) : navigate('/team', { replace: true }) })
  const [matches, setMatches] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch(base + 'team/db.json', { signal: controller.signal })
      .then(res => res.json())
      .then(db => setMatches(db.rs.matches))
      .catch(() => { if (!controller.signal.aborted) setMatches(false) })
    return () => controller.abort()
  }, [])

  const [team, date] = series.split('-')
  const day = date?.slice(5)
  const result = matches && Object.hasOwn(matches.recent, team) && matches.recent[team].find(([d]) => d === day)
  const opponent = result && teamCode(result[2])
  if (!opponent) return <main className="series-result" role="status">
    {matches === null ? '경기 기록을 불러오는 중' : '경기 기록을 불러올 수 없어요.'}
  </main>

  const [, , , stage, a, b] = result
  const winner = TEAMS[a > b ? team : opponent]
  const photo = ['t1', 'gen', 'dk', 'hle'].includes(winner.logo)
    ? 'match/assets/win-' + winner.logo + '.jpg'
    : 'team/a/' + winner.logo + '_hero.webp'
  return (
    <main className="series-result">
      <section className="series-hero">
        <img className="series-bg" src={base + photo} alt="" />
        <p>{date} · {stage}</p>
        <h1>VICTORY</h1>
        <img className="series-logo" src={base + 'team/lg/3d/' + winner.logo + '.png'} alt={winner.ko + ' 승리'} />
        <div className="series-score">
          <span>{team}</span><b>{a} : {b}</b><span>{opponent}</span>
        </div>
        <Link to="/watch?tab=highlight">▶ 경기 하이라이트</Link>
      </section>
      <section className="series-stats">
        <h2>경기 결과</h2>
        {[team, opponent].map(id => <TeamStats key={id} team={id} rows={seriesStats(matches, id, day)} />)}
      </section>
    </main>
  )
}
