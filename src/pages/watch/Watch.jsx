// 워치 (피그마 '수정 프레임(마이/알림/와치)')
// 위: 플레이어(상단바가 영상 위에 얹혀요) / 아래: 실시간 응원 · 하이라이트 · 자체 콘텐츠 탭
// 하이라이트·자체 콘텐츠에서 영상을 누르면 위 플레이어에서 재생돼요. 전체 화면을 누르면 가로 화면(채팅 겹쳐 보기)
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../../store.jsx'
import { LIVE, LIVE_CHAT, CHAT_FEED, HIGHLIGHTS, ORIGINALS } from '../../data/watch.js'
import { teamById } from '../../data/teams.js'
import { TopBar } from '../../components/Layout.jsx'
import { img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import FigIcon from '../../components/FigIcon.jsx'
import './watch.css'

const TABS = [['live', 'watch.tab.cheer'], ['hl', 'watch.tab.highlight'], ['ct', 'watch.tab.original']]

// 채팅 아이콘 (말풍선 안에 줄 두 개)
const ChatBox = () => (
  <svg width="23" height="21" viewBox="0 0 23 21" aria-hidden="true">
    <path d="M3 1h17a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4.5 4.5V15H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="currentColor" />
    <path d="M5.5 6h12M5.5 10h8" stroke="#000" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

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

// 승부예측: 다른 탭에 다녀와도 고른 팀과 남은 시간이 그대로예요 (앱을 새로 열면 처음부터)
let savedVote = null
let voteEnd = 0

// 0에서 목표 숫자까지 올라가는 숫자 (key 가 바뀌면 다시)
function useCount(to, key) {
  const [n, setN] = useState(to)
  useLayoutEffect(() => {
    if (!key || matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return }
    let id
    setN(0)
    const t0 = performance.now()
    const step = (now) => {
      const p = Math.min(1, Math.max(0, now - t0) / 800)
      setN(Math.round(to * (1 - (1 - p) ** 3)))
      if (p < 1) id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [to, key])
  return n
}

// 승부예측 막대: 이길 것 같은 팀을 누르면 양쪽 끝에서 비율만큼 차올라요. 고른 뒤에도 언제든 다른 팀으로 바꿀 수 있어요
function VoteBar({ home, away, vote, onVote }) {
  const { t } = useApp()
  const [left, setLeft] = useState(() => {
    if (!voteEnd) voteEnd = Date.now() + LIVE.voteLeft * 1000
    return Math.max(0, Math.ceil((voteEnd - Date.now()) / 1000))
  })
  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() >= voteEnd) voteEnd = Date.now() + LIVE.voteLeft * 1000 // 시연용: 0이 되면 처음부터 다시 세요
      setLeft(Math.ceil((voteEnd - Date.now()) / 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [])
  const homePct = useCount(LIVE.vote, vote), awayPct = useCount(100 - LIVE.vote, vote)
  const clock = [Math.floor(left / 60), left % 60].map((n) => String(n).padStart(2, '0')).join(':')
  const side = (team, key, pct, now) => (
    <button className={'wt-side ' + key + (vote === team.id ? ' on' : '')} style={{ '--c': team.color }}
      aria-pressed={vote === team.id} aria-label={t('watch.vote.pick', { team: team.abbr }) + (vote ? ` ${pct}%` : '')} onClick={() => onVote(team.id)}>
      <img className={'wt-side-logo ' + team.id} src={img(`logos/${team.id}.png`)} alt="" />
      <b>{team.abbr}</b>
      {vote && <em>{now}%</em>}
    </button>
  )
  return (
    <div className={'wt-vote' + (vote ? ' done' : '')}>
      {vote && (
        <div className="wt-gauge" key={vote} style={{ '--p': LIVE.vote + '%' }} aria-hidden="true">
          <i className={vote === home.id ? 'on' : ''} style={{ '--c': home.color }} />
          <i className={vote === away.id ? 'on' : ''} style={{ '--c': away.color }} />
        </div>
      )}
      {side(home, 'at-l', LIVE.vote, homePct)}
      {!vote && (
        <div className="wt-vote-mid">
          <span>SET {LIVE.set} WINNER</span>
          <small><FigIcon name="clock" />{clock}</small>
        </div>
      )}
      {side(away, 'at-r', 100 - LIVE.vote, awayPct)}
    </div>
  )
}

// 채팅 입력칸 (보내기 버튼은 팀 색 동그라미)
function ChatInput({ msg, setMsg, onSubmit, small }) {
  const { t } = useApp()
  return (
    <form className={'wt-input' + (small ? ' small' : '')} onSubmit={onSubmit}>
      <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t('watch.chatPh')} aria-label={t('watch.chatPh')} maxLength={60} />
      <button type="submit" aria-label={t('watch.send')}><FigIcon name="send" tint /></button>
    </form>
  )
}

// tint: 승부예측을 한 뒤에는 닉네임이 응원팀 색으로 보여요
function ChatRow({ m, L, t, tint }) {
  return m.bot ? (
    <li className={'bot' + (m.key || m.ev ? ' long' : '')}>
      <b><span className="wt-bot-ic"><img src={img('chat/poro.webp')} alt="" /></span>{t('watch.poroBot')}</b>
      <span>{m.key ? t(m.key, { ...m.vars, event: m.ev ? L(m.ev) : '' }) : L(m.text)}</span>
    </li>
  ) : (
    <li className={m.me ? 'me' : ''}><b style={tint && m.team ? { color: teamById(m.team).color } : undefined}>{m.user}</b><span>{m.text}</span></li>
  )
}

// 화면 높이에 맞춰 들어가는 줄 수만큼 보여요. 새 채팅이 오면 목록이 한 줄 위로 밀려 올라가요 (맨 위 줄은 위로 사라짐)
const ROW = 32, ROW_GAP = 12, MAX_ROWS = 8
function ChatList({ chat, L, t, tint }) {
  const box = useRef(null)
  const [show, setShow] = useState(6)
  useLayoutEffect(() => {
    const fit = () => setShow(Math.max(1, Math.min(MAX_ROWS, Math.floor((box.current.clientHeight + ROW_GAP) / ROW))))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  const rows = chat.slice(-(show + 1)) // 위로 사라질 한 줄까지
  return (
    <div className="wt-chat-box" ref={box}>
      <div className="wt-chat-win" style={{ height: show * ROW - ROW_GAP }}>
        <ul key={chat[chat.length - 1]?.id} className={'wt-chat roll' + (rows.length > show ? ' has-out' : '')}>
          {rows.map((m) => <ChatRow key={m.id} m={m} L={L} t={t} tint={tint} />)}
        </ul>
      </div>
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
  const [vote, setVote] = useState(savedVote) // 승부예측에서 고른 팀 id
  const pickWinner = (id) => { savedVote = id; setVote(id) }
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
    const mine = { user: state.nickname || '한타요정', text, me: true, team: vote }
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
    if (has(/응원|예측|투표|cheer|predict|vote|应援|预测|cổ vũ|dự đoán/i))
      return { bot: true, key: 'watch.ask.cheer', vars: { home: home.abbr, away: away.abbr, p: LIVE.vote, q: 100 - LIVE.vote } }
    if (has(/몇\s*분|시간|남았|남음|남은|언제|끝나|minute|time|分钟|时间|结束|phút|bao lâu|kết thúc/i))
      return { bot: true, key: 'watch.ask.time', vars: { n: LIVE.set, clock: LIVE.clock } }
    if (has(/뭔\s*일|무슨|왜|채팅|상황|일\s*있|happen|going on|what's up|why|怎么|发生|为什么|chuyện gì|sao/i))
      return { bot: true, key: 'watch.ask.event', ev: lastEvent.current.ask || lastEvent.current.text }
    return { bot: true, key: 'watch.ask.unknown' }
  }
  // inLand: 가로 화면 안에 그릴 때 true. 가로 화면이 열려 있으면 세로 쪽 영상은 멈춰서 소리가 두 번 안 나요
  const playerBits = (inLand) => (
    <>
      {isLive
        ? <LiveVideo paused={paused || (land && !inLand)} muted={muted || (land && !inLand)} timeRef={liveTime} />
        : <img className="wt-poster" src={poster} alt="" />}
      <button className="wt-center" onClick={() => setPaused((p) => !p)} aria-label={paused ? t('watch.play') : t('watch.pause')}>
        <FigIcon name={paused ? 'play' : 'pause'} />
      </button>
    </>
  )

  // 영상 아래쪽 왼쪽: 라이브는 LIVE + 시청자 수, 다시보기는 재생 시간
  const badges = isLive
    ? <span className="wt-badges"><i className="wt-live">LIVE</i><i className="wt-viewers">{L(LIVE.viewers)}</i></span>
    : <span className="wt-time">12:34 / 21:05</span>
  const muteBtn = (icon) => (
    <button onClick={() => setMuted((m) => !m)} aria-label={muted ? t('watch.unmute') : t('watch.mute')}>{muted ? <FigIcon name={icon} /> : <Icon name="volume" size={24} />}</button>
  )

  return (
    <main className={'wt page-enter' + (tab === 'live' ? ' is-live' : ' is-list')}>
      <section className={'wt-player' + (ctlOn ? '' : ' ctl-off')} onClick={onPlayerTap}>
        {playerBits(false)}
        <div className="wt-shade" />
        <div className="wt-top"><TopBar overlay /></div>
        <div className="wt-foot">
          {badges}
          <span className="wt-tools">
            {muteBtn('mute')}
            <button aria-label={t('watch.more')}><FigIcon name="more" /></button>
            <button onClick={() => setLand(true)} aria-label={t('watch.fullscreen')}><FigIcon name="expand" /></button>
          </span>
        </div>
      </section>

      <section className="wt-info">
        {!isLive && <div className="wt-pbar"><i /></div>}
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
          <VoteBar home={home} away={away} vote={vote} onVote={pickWinner} />
          <ChatList chat={chat} L={L} t={t} tint={!!vote} />
          <ChatInput msg={msg} setMsg={setMsg} onSubmit={send} />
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
              <button className="wt-land-back" onClick={() => setLand(false)} aria-label={t('common.back')}><FigIcon name="land-back" /></button>
              <div>
                <b>{title}</b>
                <small>{meta}</small>
              </div>
            </div>
            {isLive && chatOn && (
              <div className="wt-land-chat">
                <div className="wt-land-chat-h"><b>{t('watch.chatTitle')}</b><button onClick={() => setChatOn(false)}>{t('watch.hideChat')}<FigIcon name="close" /></button></div>
                <div className="wt-land-list"><ul className="wt-chat small">{chat.slice(-7).map((m) => <ChatRow key={m.id} m={m} L={L} t={t} tint={!!vote} />)}</ul></div>
                <ChatInput msg={msg} setMsg={setMsg} onSubmit={send} small />
              </div>
            )}
            <div className="wt-land-foot">
              {badges}
              <span className="wt-tools">
                {isLive && !chatOn && <button onClick={() => setChatOn(true)} aria-label={t('watch.chatTitle')}><ChatBox /></button>}
                {muteBtn('land-mute')}
                <button aria-label={t('watch.more')}><FigIcon name="land-more" /></button>
                <button onClick={() => setLand(false)} aria-label={t('watch.minimize')}><FigIcon name="shrink" /></button>
              </span>
              <div className={'wt-land-prog' + (isLive ? '' : ' vod')}><i /></div>
            </div>
          </div>
        </div>,
        document.querySelector('.app') || document.body,
      )}
    </main>
  )
}
