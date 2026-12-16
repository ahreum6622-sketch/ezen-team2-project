// 워치: 라이브 영상 + 시청처 연결 · 실시간 응원 / 하이라이트 / 자체 콘텐츠
import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { matchById } from '../../data/matches.js'
import { LIVE, PLATFORMS, CHAT, HIGHLIGHTS, ORIGINALS } from '../../data/watch.js'
import { TeamLogo, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { longDate } from '../../time.js'
import { mix } from '../../theme.js'
import './watch.css'

export default function Watch() {
  const { state, t, L } = useApp()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'cheer'
  const m = matchById(LIVE.match)
  const A = teamById(m.a)
  const B = teamById(m.b)
  const [where, setWhere] = useState(false)

  return (
    <main className="wt page-enter">
      <div className="wt-video">
        <div className="wt-poster">
          <img className="wt-poster-img" src={img('watch/live.webp')} alt="" />
          <span className="wt-live"><span className="live-badge">LIVE</span><span className="wt-viewers">{L(LIVE.viewers)}</span></span>
          <button className="wt-ext" onClick={() => setWhere((v) => !v)} aria-expanded={where} aria-label={t('watch.where')}>
            <Icon name="external" size={20} />
          </button>
          <button className="wt-play" onClick={() => setWhere(true)} aria-label={t('watch.play')}>
            <Icon name="play" size={28} />
          </button>
          {where && (
            <div className="wt-where" role="menu">
              <p>{t('watch.whereTitle')}</p>
              {PLATFORMS.map((p) => (
                <a key={p.id} role="menuitem" href={p.url} target="_blank" rel="noreferrer">
                  {state.lang === 'ko' ? p.name : p.en} <Icon name="external" size={14} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="wt-title">
        <h2>{L(LIVE.title)}</h2>
        <p>{L(LIVE.caster)}</p>
      </div>
      <div className="wt-tabs" role="tablist">
        {['cheer', 'highlight', 'original'].map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp({ tab: k }, { replace: true })}>
            {t(`watch.tab.${k}`)}
          </button>
        ))}
      </div>
      {tab === 'cheer' && <Cheer m={m} A={A} B={B} />}
      {tab === 'highlight' && <Highlights m={m} A={A} B={B} />}
      {tab === 'original' && <Originals />}
    </main>
  )
}

function Score({ m, A, B, clock }) {
  return (
    <div className="wt-score">
      <div className="wt-score-team"><span className="wt-score-logo"><TeamLogo id={A.id} size={44} optical /></span><b>{A.abbr}</b></div>
      <div className="wt-score-mid">
        <b>{m.score[0]} : {m.score[1]}</b>
        {clock && <small>{clock}</small>}
      </div>
      <div className="wt-score-team"><span className="wt-score-logo"><TeamLogo id={B.id} size={44} optical /></span><b>{B.abbr}</b></div>
    </div>
  )
}

function Cheer({ m, A, B }) {
  const { t, L } = useApp()
  const [msgs, setMsgs] = useState(CHAT.map((c) => ({ user: c.user, text: L(c.text) })))
  const [text, setText] = useState('')
  const list = useRef(null)
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [msgs])
  // 응원 버튼: 채팅창에 내 응원이 올라가요
  const cheer = (tm) => setMsgs((x) => [...x, { user: t('watch.me'), text: t('watch.cheerMsg', { team: tm.abbr }), me: true }])
  const send = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setMsgs((x) => [...x, { user: t('watch.me'), text: text.trim(), me: true }])
    setText('')
  }
  return (
    <div className="wt-body">
      {/* 시안 '[환서] 라이브 채팅': 점수판 + 응원 버튼만 */}
      <div className="wt-board"><Score m={m} A={A} B={B} /></div>
      <div className="wt-cheer">
        {[['a', A], ['b', B]].map(([k, tm]) => (
          <button key={k} onClick={() => cheer(tm)} className="wt-cheer-btn">
            <TeamLogo id={tm.id} size={24} optical />
            <span>{t('watch.cheer')}</span>
          </button>
        ))}
      </div>
      <ul className="wt-chat" ref={list} aria-live="polite">
        {msgs.map((c, i) => (
          <li key={i} className={c.me ? 'me' : ''}><b>{c.user}</b><span>{c.text}</span></li>
        ))}
      </ul>
      <form className="wt-input" onSubmit={send}>
        <label className="sr-only" htmlFor="wt-msg">{t('watch.chatPh')}</label>
        <input id="wt-msg" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('watch.chatPh')} maxLength={80} />
        <button type="submit" className="btn btn-point">{t('watch.send')}</button>
      </form>
    </div>
  )
}

function VideoCard({ title, sub, len, teams, big, image }) {
  const c1 = teams?.[0] ? teamById(teams[0]).color : '#352873'
  const c2 = teams?.[1] ? teamById(teams[1]).color : '#0b0a10'
  return (
    <button className={'wt-card' + (big ? ' big' : '')}>
      <span className="wt-card-art" style={{ background: image ? `#000 url(${img(image)}) center / cover` : `linear-gradient(120deg, ${mix(c1, '#000000', 0.25)}, ${mix(c2, '#000000', 0.6)})` }}>
        <span className="wt-card-play"><Icon name="play" size={16} /></span>
        {len && <span className="wt-card-len">{len}</span>}
      </span>
      <span className="wt-card-info">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
    </button>
  )
}

function Highlights({ m, A, B }) {
  const { state, L } = useApp()
  return (
    <div className="wt-body">
      <div className="wt-list">
        {HIGHLIGHTS.map((h) => (
          <VideoCard key={h.id} title={L(h.title)} sub={`${longDate(`${h.date}T12:00`, state.lang)} · LCK`} len={h.len} teams={h.teams} image={h.img} />
        ))}
      </div>
    </div>
  )
}

function Originals() {
  const { L } = useApp()
  return (
    <div className="wt-body">
      <div className="wt-list">
        {ORIGINALS.map((o) => (
          <VideoCard key={o.id} title={L(o.title)} len={o.len} teams={[o.team]} image={o.img} />
        ))}
      </div>
    </div>
  )
}
