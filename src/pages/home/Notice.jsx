// 공지사항: 팀 필터 + 주요 소식 + 소식 목록 (응원팀이 있으면 그 팀이 먼저 골라져 있어요)
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { TEAMS, teamById } from '../../data/teams.js'
import { NEWS } from '../../data/news.js'
import Icon from '../../components/Icon.jsx'
import { TeamLogo, img } from '../../components/Visuals.jsx'
import { mix } from '../../theme.js'
import './notice.css'

export default function Notice() {
  const { state, t, L } = useApp()
  const nav = useNavigate()
  const [filter, setFilter] = useState(state.teamId || 'all')
  const [open, setOpen] = useState(null)
  const list = NEWS.filter((n) => filter === 'all' || n.team === filter)
  // 시안: 전체팀은 main 2개, 팀 선택 시에는 그 팀의 teamMain 2개가 '주요 소식'
  const main = list.filter((n) => (filter === 'all' ? n.main : n.teamMain))
  const typeLabel = (n) => t(`news.${n.type}`)
  const title = (n) => L(filter !== 'all' && n.teamTitle ? n.teamTitle : n.title)

  return (
    <main className="notice top-grad page-enter">
      <header className="notice-head">
        <button onClick={() => (history.length > 1 ? nav(-1) : nav('/home'))} aria-label={t('common.back')}>
          <Icon name="back" size={22} stroke={2.4} />
        </button>
        <h1>{t('home.notice')}</h1>
      </header>
      <div className="notice-filter h-scroll" role="tablist">
        <button role="tab" aria-selected={filter === 'all'} className={'notice-f' + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>
          <span className="notice-f-circle">ALL</span>
          <small>{t('notice.allTeams')}</small>
        </button>
        {TEAMS.map((tm) => (
          <button key={tm.id} role="tab" aria-selected={filter === tm.id} className={'notice-f' + (filter === tm.id ? ' on' : '')} onClick={() => setFilter(tm.id)}>
            <span className="notice-f-circle"><TeamLogo id={tm.id} size={30} /></span>
            <small>{tm.abbr}</small>
          </button>
        ))}
      </div>
      <div className="notice-body">
        {main.length >= 2 && (
          <section className="notice-main">
            <h2 className="h-sub">{t('notice.top')}</h2>
            <div className="notice-grid">
              {main.slice(0, 2).map((n) => (
                <button key={n.id} className="notice-tile" onClick={() => setOpen(open === n.id ? null : n.id)}>
                  <Thumb n={n} big />
                  <small>{typeLabel(n)}</small>
                  <b>{title(n)}</b>
                  <small>{n.date.replaceAll('-', '.')}</small>
                </button>
              ))}
            </div>
            {main.some((n) => n.id === open) && <p className="notice-open">{L(main.find((n) => n.id === open).body)}</p>}
          </section>
        )}
        <ul className="notice-list">
          {(main.length >= 2 ? list.filter((n) => !main.slice(0, 2).includes(n)) : list).map((n) => (
            <li key={n.id}>
              <button className="notice-row" onClick={() => setOpen(open === n.id ? null : n.id)} aria-expanded={open === n.id}>
                <div className="notice-row-text">
                  <small>{typeLabel(n)} · {teamById(n.team).abbr}</small>
                  <b>{title(n)}</b>
                  <small>{n.date.replaceAll('-', '.')}</small>
                </div>
                <Thumb n={n} />
              </button>
              {open === n.id && <p className="notice-open">{n.body ? L(n.body) : t('notice.seeOfficial')}</p>}
            </li>
          ))}
          {!list.length && <li className="notice-empty">{t('notice.empty')}</li>}
        </ul>
      </div>
    </main>
  )
}

function Thumb({ n, big }) {
  const tm = teamById(n.team)
  if (n.thumb && !big) return <img className="notice-thumb" src={img(n.thumb)} alt="" loading="lazy" />
  if (n.img) return <img className={'notice-thumb' + (big ? ' big' : '')} src={img(n.img)} alt="" loading="lazy" />
  return (
    <span className={'notice-thumb' + (big ? ' big' : '')} style={{ background: `#141218 linear-gradient(135deg, ${mix(tm.color, '#141218', 0.45)}, ${mix(tm.color, '#141218', 0.95)})` }}>
      {n.faces && (
        <span className="notice-faces">
          {n.faces.map((id) => <img key={id} src={img(`players/${id}.webp`)} alt="" loading="lazy" />)}
        </span>
      )}
      <span className="notice-thumb-logo"><TeamLogo id={n.team} size={big ? 22 : 12} /></span>
    </span>
  )
}
