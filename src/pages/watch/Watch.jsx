// 워치 (피그마 'Section 123456789')
// 위: 플레이어(상단바가 영상 위에 얹혀요) / 아래: 실시간 응원 · 하이라이트 · 자체 컨텐츠 탭
// 하이라이트·자체 컨텐츠에서 영상을 누르면 위 플레이어에서 재생돼요. 전체 화면을 누르면 가로 화면(채팅 겹쳐 보기)
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../../store.jsx'
import { LIVE, LIVE_CHAT, CHAT_FEED, HIGHLIGHTS, ORIGINALS } from '../../data/watch.js'
import { teamById } from '../../data/teams.js'
import { TopBar } from '../../components/Layout.jsx'
import { TeamLogo, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import './watch.css'

const TABS = [['live', 'watch.tab.cheer'], ['hl', 'watch.tab.highlight'], ['ct', 'watch.tab.original']]

// 채팅 아이콘 (말풍선 안에 줄 두 개)
const ChatBox = () => (
  <svg width="23" height="21" viewBox="0 0 23 21" aria-hidden="true">
    <path d="M3 1h17a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4.5 4.5V15H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="currentColor" />
    <path d="M5.5 6h12M5.5 10h8" stroke="#000" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

// "T1 응원" 처럼 팀 약자만 팀 색으로
// 점수 옆 로고: 로고 모양으로 색을 칠해서, 응원 누르면 흰색 → 팀색이 테두리 없이 깔끔하게 바뀜
const LOGO_COLOR = { gen: '#D2B984' } // 젠지 로고 실제 금색 (팀색보다 밝음)
// 실시간 응원 라이브 영상: 자동재생 · 계속 반복 · 가운데 버튼으로 멈춤/재생 · 음소거 버튼으로 소리
function LiveVideo({ paused, muted, timeRef }) {
  const v = useRef(null)
  const synced = useRef(false) // 저장해 둔 위치로 옮긴 뒤부터만 위치를 기록 (처음 0초가 덮어쓰지 않게)
  useEffect(() => { const el = v.current; if (el && timeRef.current) el.currentTime = timeRef.current }, [])
  useEffect(() => {
    const el = v.current
    if (!el) return
    if (paused) el.pause()
    else {
      if (Math.abs(el.currentTime - timeRef.current) > 0.5) el.currentTime = timeRef.current // 가로 화면에서 본 데까지 이어서
      el.play().catch(() => {})
    }
  }, [paused])
  return (
    <video ref={v} className="wt-poster live" src={img('../videos/watch-live.mp4')} poster={img('watch/live-video.webp')}
      autoPlay={!paused} muted={muted} loop playsInline preload="auto" onLoadedMetadata={(e) => { if (timeRef.current) e.currentTarget.currentTime = timeRef.current; synced.current = true }}
      onTimeUpdate={(e) => { const el = e.currentTarget; if (!paused && synced.current && el.isConnected) timeRef.current = el.currentTime }} />
  )
}

function LogoMask({ team, w, h }) {
  const file = team.id === 't1' ? 'logos/t1-white.png' : `logos/${team.id}.png`
  return <span className="wt-mask" role="img" aria-label={team.abbr} style={{ WebkitMaskImage: `url(${img(file)})`, maskImage: `url(${img(file)})`, '--c': LOGO_COLOR[team.id] || team.color, width: w, height: h, aspectRatio: h ? undefined : '400 / 164' }} />
}

function CheerLabel({ team }) {
  const { t } = useApp()
  const [a, b] = t('watch.cheerBtn').split('{team}')
  return <>{a}<span style={{ color: team.color }}>{team.abbr}</span>{b}</>
}

function ChatRow({ m, L, t }) {
  return m.bot ? (
    <li className={'bot' + (m.key || m.ev ? ' long' : '')}>
      <b><span className="wt-bot-ic"><img src={img('chat/poro.webp')} alt="" /></span>{t('watch.poroBot')}</b>
      <span>{m.key ? t(m.key, { ...m.vars, event: m.ev ? L(m.ev) : '' }) : L(m.text)}</span>
    </li>
  ) : (
    <li className={m.me ? 'me' : ''}><b>{m.user}</b><span>{m.text}</span></li>
  )
}

// show: 보이는 줄 수. 새 채팅이 오면 목록이 한 줄 위로 밀려 올라가요 (맨 위 줄은 위로 사라짐)
function ChatList({ chat, L, t, small, show }) {
  if (!show) {
    return <ul className={'wt-chat' + (small ? ' small' : '')}>{chat.map((m) => <ChatRow key={m.id} m={m} L={L} t={t} />)}</ul>
  }
  const rows = chat.slice(-(show + 1)) // 위로 사라질 한 줄까지
  const last = chat[chat.length - 1]?.id
  return (
    <div className="wt-chat-win" style={{ '--rows': show }}>
      <ul key={last} className={'wt-chat roll' + (rows.length > show ? ' has-out' : '')}>
        {rows.map((m) => <ChatRow key={m.id} m={m} L={L} t={t} />)}
      </ul>
    </div>
  )
}

export default function Watch() {
  const { state, t, L } = useApp()
  const [tab, setTab] = useState('live')
  const [playing, setPlaying] = useState({ hl: HIGHLIGHTS[0].id, ct: ORIGINALS[0].id })
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(true) // 휴대폰·브라우저는 소리 켠 채 자동재생을 막아서, 음소거로 시작해요
  // 영상 위 버튼들: 재생 중이면 숨기고(영상도 밝게), 화면을 누르면 2.5초 동안 보였다가 다시 사라져요. 멈춤 상태면 계속 보여요
  const [ctl, setCtl] = useState(false)
  const ctlTimer = useRef(null)
  const showCtl = () => { setCtl(true); clearTimeout(ctlTimer.current); ctlTimer.current = setTimeout(() => setCtl(false), 2500) }
  const hideCtl = () => { clearTimeout(ctlTimer.current); setCtl(false) }
  useEffect(() => () => clearTimeout(ctlTimer.current), [])
  const ctlOn = paused || ctl
  // 영상 빈 곳을 누르면: 버튼이 보이면 숨기고, 숨어 있으면 보여줘요. 버튼을 누르면 2.5초를 다시 세요
  const onPlayerTap = (e) => { if (e.target.closest('button, form, .wt-land-chat')) { showCtl(); return } ctlOn && !paused ? hideCtl() : showCtl() }
  const liveTime = useRef(0) // 라이브 영상 재생 위치 (세로↔가로 바꿔도 이어서 재생)
  const [land, setLand] = useState(false) // 가로 화면
  const [chatOn, setChatOn] = useState(true) // 가로 화면 채팅 겹쳐 보기
  const [cheer, setCheer] = useState(LIVE.cheer)
  const [chat, setChat] = useState(() => LIVE_CHAT.map((m, i) => ({ ...m, id: i })))
  const botOn = useRef(true) // '/포로봇끄기' 하면 false → 포로봇 경기 알림이 안 올라와요
  const lastEvent = useRef(LIVE_CHAT.filter((m) => m.bot).pop()) // 가장 최근 경기 상황 (알림을 꺼도 계속 기억해요)
  const addChat = (...ms) => setChat((c) => {
    let id = c[c.length - 1]?.id ?? 0
    return [...c, ...ms.map((m) => ({ ...m, id: ++id }))].slice(-20)
  })
  // 실시간 응원 채팅이 2.5초마다 하나씩 올라와요
  useEffect(() => {
    if (tab !== 'live') return
    let n = 0
    const id = setInterval(() => {
      let m = CHAT_FEED[n++ % CHAT_FEED.length]
      if (m.bot) lastEvent.current = m
      if (m.bot && !botOn.current) m = CHAT_FEED[n++ % CHAT_FEED.length] // 알림 꺼짐: 포로봇 건너뛰기
      addChat(m)
    }, 2500)
    return () => clearInterval(id)
  }, [tab])
  const [msg, setMsg] = useState('')
  const home = teamById(LIVE.home), away = teamById(LIVE.away)

  // 지금 위에 보이는 영상
  const list = tab === 'hl' ? HIGHLIGHTS : ORIGINALS
  const cur = tab === 'live' ? null : list.find((v) => v.id === playing[tab])
  const title = cur ? L(cur.title) : L(LIVE.title)
  const meta = cur ? L(cur.meta) : L(LIVE.meta)
  const poster = cur ? img(cur.big || cur.img) : img(LIVE.poster)
  const isLive = tab === 'live'
  const md = (d) => new Intl.DateTimeFormat({ ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', vi: 'vi-VN' }[state.lang], { month: 'long', day: 'numeric' }).format(new Date(d + 'T12:00'))

  useEffect(() => { setPaused(!isLive) }, [tab]) // 다시보기 영상은 멈춘 상태(재생 버튼)로 시작
  const pick = (id) => { setPlaying((p) => ({ ...p, [tab]: id })); setPaused(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const send = (e) => {
    e.preventDefault()
    const text = msg.trim()
    if (!text) return
    const mine = { user: state.nickname || '유도짱짱맨', text, me: true }
    const cmd = text.replace(/[<>\s]/g, '') // '</포로봇끄기>', '/포로봇 끄기' 처럼 보내도 알아들어요
    if (cmd === '/포로봇끄기') { botOn.current = false; addChat(mine, { bot: true, key: 'watch.botOff' }) }
    else if (cmd === '/포로봇켜기') { botOn.current = true; addChat(mine, { bot: true, key: 'watch.botOn' }) }
    else if (cmd.startsWith('/') && cmd.length > 1) { addChat(mine); setTimeout(() => addChat(answer(text)), 700) } // 포로봇에게 질문
    else addChat(mine)
    setMsg('')
  }
  // 포로봇 질문 답변 (예시용: 질문 속 낱말을 보고 미리 정해 둔 답 중에서 골라요)
  const answer = (q) => {
    const has = (re) => re.test(q)
    if (has(/점수|스코어|몇\s*대\s*몇|score|比分|tỉ số|tỷ số/i))
      return { bot: true, key: 'watch.ask.score', vars: { home: home.abbr, away: away.abbr, a: LIVE.score[0], b: LIVE.score[1], n: LIVE.set, clock: LIVE.clock } }
    if (has(/이기|이길|이겨|승리|누가|앞서|winning|win|lead|赢|胜|领先|thắng|dẫn/i)) { // 누가 이겨? → 세트 점수로
      const [a, b] = LIVE.score
      if (a === b) return { bot: true, key: 'watch.ask.tie', vars: { a, b, n: LIVE.set, clock: LIVE.clock } }
      return { bot: true, key: 'watch.ask.lead', vars: { team: (a > b ? home : away).abbr, a: Math.max(a, b), b: Math.min(a, b), n: LIVE.set, clock: LIVE.clock } }
    }
    if (has(/응원|cheer|应援|cổ vũ/i))
      return { bot: true, key: 'watch.ask.cheer', vars: { home: home.abbr, away: away.abbr, p: cheer, q: 100 - cheer } }
    if (has(/몇\s*분|시간|남았|남음|남은|언제|끝나|minute|time|分钟|时间|结束|phút|bao lâu|kết thúc/i))
      return { bot: true, key: 'watch.ask.time', vars: { n: LIVE.set, clock: LIVE.clock } }
    if (has(/뭔\s*일|무슨|왜|채팅|상황|일\s*있|happen|going on|what's up|why|怎么|发生|为什么|chuyện gì|sao/i))
      return { bot: true, key: 'watch.ask.event', ev: lastEvent.current.ask || lastEvent.current.text }
    return { bot: true, key: 'watch.ask.unknown' }
  }
  const [flash, setFlash] = useState({ side: null, n: 0 }) // 응원 누를 때마다 그 팀 로고가 팀색으로 번쩍했다 꺼짐
  const cheerFor = (side) => setFlash((f) => ({ side, n: f.n + 1 })) || setCheer((c) => Math.max(5, Math.min(95, c + (side === 'home' ? 1 : -1))))

  // inLand: 가로 화면 안에 그릴 때 true. 가로 화면이 열려 있으면 세로 쪽 영상은 멈춰서 소리가 두 번 안 나요
  const playerBits = (inLand) => (
    <>
      {isLive
        ? <LiveVideo paused={paused || (land && !inLand)} muted={muted || (land && !inLand)} timeRef={liveTime} />
        : <img className="wt-poster" src={poster} alt="" />}
      <button className="wt-center" onClick={() => setPaused((p) => !p)} aria-label={paused ? t('watch.play') : t('watch.pause')}>
        <Icon name={paused ? 'play' : 'pause'} size={40} />
      </button>
    </>
  )

  return (
    <main className={'wt page-enter' + (tab === 'live' ? ' is-live' : ' is-list')}>
      <section className={'wt-player' + (ctlOn ? '' : ' ctl-off')} onClick={onPlayerTap}>
        {playerBits(false)}
        <div className="wt-top"><TopBar overlay /></div>
        {isLive && (
          <div className="wt-livebar">
            <span className="wt-live">LIVE</span>
            <span className="wt-viewers">{L(LIVE.viewers)}</span>
          </div>
        )}
        {isLive && (
          <div className="wt-tr">
            <button onClick={() => setMuted((m) => !m)} aria-label={muted ? t('watch.unmute') : t('watch.mute')}><Icon name={muted ? 'mute' : 'volume'} size={24} /></button>
            <button aria-label={t('watch.more')}><Icon name="more" size={24} /></button>
          </div>
        )}
        <div className="wt-foot">
          {isLive && <span className="wt-land-live"><i />LIVE</span>}
          <button onClick={() => setLand(true)} aria-label={t('watch.fullscreen')}><Icon name="fullscreen" size={20} /></button>
          {isLive ? <div className="wt-pbar live" /> : <div className="wt-pbar"><i style={{ width: '65%' }} /></div>}
        </div>
      </section>

      <section className="wt-info">
        <h1>{title}</h1>
        <p>{meta}</p>
      </section>

      <nav className="wt-tabs" role="tablist">
        {TABS.map(([k, key]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t(key)}</button>
        ))}
      </nav>

      {isLive && (
        <section className="wt-livebox">
          <div className="wt-score">
            <span key={'h' + (flash.side === 'home' ? flash.n : 0)} className={'wt-logo wt-home' + (flash.side === 'home' && flash.n ? ' flash' : '')}><LogoMask team={home} w={64} /></span>
            <div className="wt-num">
              <b>{LIVE.score[0]} : {LIVE.score[1]}</b>
              <small>{t('watch.setN', { n: LIVE.set })}·{LIVE.clock}</small>
            </div>
            <span key={'a' + (flash.side === 'away' ? flash.n : 0)} className={'wt-logo away' + (flash.side === 'away' ? ' flash' : '')}><LogoMask team={away} w={43} h={38} /></span>
          </div>
          <div className="wt-gauge">
            <small>{t('watch.tab.cheer')}</small>
            <div className="wt-bar" style={{ '--a': home.color, '--b': away.color }}>
              <i style={{ width: cheer + '%' }} />
            </div>
            <div className="wt-pct"><b>{cheer}%</b><span>{100 - cheer}%</span></div>
          </div>
          <div className="wt-cheer">
            <button onClick={() => cheerFor('home')}><CheerLabel team={home} /></button>
            <button onClick={() => cheerFor('away')}><CheerLabel team={away} /></button>
          </div>
          <ChatList chat={chat} L={L} t={t} show={5} />
          <form className="wt-input" onSubmit={send}>
            <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t('watch.chatPh')} aria-label={t('watch.chatPh')} maxLength={60} />
            <button type="submit">{t('watch.send')}</button>
          </form>
        </section>
      )}

      {!isLive && (
        <ul className="wt-list" key={tab}>
          {list.map((v) => {
            const on = v.id === playing[tab]
            return (
              <li key={v.id} className={on ? 'on' : ''}>
                <button onClick={() => pick(v.id)}>
                  <img src={img(v.img)} alt="" />
                  <span className="wt-list-txt">
                    <b>{L(v.title)}</b>
                    <small>{L(v.meta)}</small>
                    <em>{on ? `${t('watch.playing')} · ${md(v.date)}` : md(v.date)}</em>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {land && createPortal(
        <div className="wt-land" role="dialog" aria-label={t('watch.fullscreen')}>
          <div className={'wt-land-in' + (ctlOn ? '' : ' ctl-off')} onClick={onPlayerTap}>
            {playerBits(true)}
            <div className="wt-land-shade top" />
            <div className="wt-land-shade bottom" />
            <div className="wt-land-head">
              <button className="wt-land-back" onClick={() => setLand(false)} aria-label={t('common.back')}><Icon name="back" size={26} /></button>
              {isLive && <span className="wt-live">LIVE</span>}
              <div>
                <b>{title}</b>
                <small>{meta}{isLive && ` · ${L(LIVE.viewers)}`}</small>
              </div>
              <span className="wt-land-tools">
                <button onClick={() => setMuted((m) => !m)} aria-label={muted ? t('watch.unmute') : t('watch.mute')}><Icon name={muted ? 'mute' : 'volume'} size={24} /></button>
                {isLive && <button onClick={() => setChatOn((c) => !c)} aria-label={t('watch.chatTitle')}><ChatBox /></button>}
                <button aria-label={t('watch.more')}><Icon name="more" size={24} /></button>
              </span>
            </div>
            {isLive && chatOn && (
              <div className="wt-land-chat">
                <div className="wt-land-chat-h"><b>{t('watch.chatTitle')}</b><button onClick={() => setChatOn(false)}>{t('watch.hideChat')} ×</button></div>
                <ChatList chat={chat.slice(-7)} L={L} t={t} small />
                <form className="wt-input small" onSubmit={send}>
                  <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t('watch.chatPh')} aria-label={t('watch.chatPh')} maxLength={60} />
                  <button type="submit">{t('watch.send')}</button>
                </form>
              </div>
            )}
            <div className="wt-land-foot">
              {isLive && <span className="wt-land-live"><i />LIVE</span>}
              <button onClick={() => setLand(false)} aria-label={t('watch.minimize')}><Icon name="minimize" size={22} /></button>
              <div className="wt-land-prog" />
            </div>
          </div>
        </div>,
        document.querySelector('.app') || document.body,
      )}
    </main>
  )
}
