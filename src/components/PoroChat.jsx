// 포로 챗 시트 (피그마 'PENTA · 챗봇 고도화' 1 첫 화면 · 2 대화 중 · 5 대회 방식 한눈에)
// 하단바 가운데 P 버튼을 누르면 지금 화면 위로 올라와요. 답변은 data/poro.js 에 정해둔 것만 보여줘요.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { CHIPS, QA, TIMELINE, findAnswer } from '../data/poro.js'
import { img } from './Visuals.jsx'
import './poro.css'

// [[단어|질문id]] → 밑줄 링크
function Rich({ text, onAsk }) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g)
  return parts.map((p, i) => {
    const m = p.match(/^\[\[([^|]+)\|([^\]]+)\]\]$/)
    return m ? <button key={i} className="pc-link" onClick={() => onAsk(m[2])}>{m[1]}</button> : <span key={i}>{p}</span>
  })
}

function Timeline({ onAsk }) {
  const { t, L } = useApp()
  return (
    <div className="pc-tl">
      <p className="pc-tl-head">{t('poro.tlTitle')}</p>
      <ol>
        {TIMELINE.map((s) => (
          <li key={s.id} className={(s.done ? 'done' : '') + (s.cur ? ' cur' : '')}>
            <button onClick={() => onAsk(s.id)}>
              <span className="pc-tl-dot" aria-hidden="true" />
              <span><b>{L(s.name)}</b><small>{L(s.sub)}</small></span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

// 첫 화면 질문에서 팀 색으로 칠할 단어 (글자 색만 바뀌고 크기·위치는 그대로)
const KEYWORD = {
  where: { ko: 'T1 경기', en: 'T1', zh: 'T1 的比赛', vi: 'trận T1' },
  superweek: { ko: '슈퍼 위크', en: 'Super Week', zh: '超级周', vi: 'Super Week' },
  playoff: { ko: '플레이오프', en: 'playoffs', zh: '季后赛', vi: 'playoff' },
  next: { ko: '다음 경기', en: 'next match', zh: '下一场比赛', vi: 'Trận tiếp theo' },
  pick: { ko: '어느 팀', en: 'Which team', zh: '哪支战队', vi: 'đội nào' },
}
// 글자에 쓰는 팀 색: 어두운 색은 검은 배경에서 잘 안 읽혀서 밝은 색으로. 팀 미선택은 연보라, T1은 밝은 핑크 (나머지 팀은 팀 색 그대로)
const TEXT_COLOR = { none: '#a99bff', t1: '#ff6078' }
function Tint({ text, word }) {
  const i = text.indexOf(word)
  if (i < 0) return text
  return <>{text.slice(0, i)}<em>{word}</em>{text.slice(i + word.length)}</>
}

// 포로 그림 (헤드셋은 원래 보라색 그대로)
function PoroPic() {
  return <img className="pc-poro-pic" src={img('chat/poro.webp')} alt="" aria-hidden="true" />
}

// 첫 화면 포로: 처음부터 가만히 있는 포로가 보이고, 시트가 다 올라오면 윙크한 뒤 눈 뜬 얼굴로 돌아와요. 15초마다 다시 윙크해요.
// 윙크 그림(움직이는 webp)은 앱을 켤 때 미리 받아 둬요 → 열 때마다 기다림 없이 처음부터 다시 재생돼요
const WINK_SRC = img('chat/poro-wink.webp')
let winkBlob = null
fetch(WINK_SRC).then((r) => r.blob()).then((b) => { winkBlob = b }).catch(() => {})
const WINK_STILL = img('chat/poro-wink-0.webp') // 윙크 영상의 첫 장면(눈 뜬 얼굴) — 바뀌는 순간 티가 안 나게 같은 그림을 깔아둬요
new Image().src = WINK_STILL

function WinkPoro() {
  const [src, setSrc] = useState(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    let url = null
    const play = () => {
      if (!winkBlob) return // 아직 못 받았으면 이번엔 건너뛰고 가만히 있는 포로만
      if (url) URL.revokeObjectURL(url)
      url = URL.createObjectURL(winkBlob) // 매번 새 주소라 처음 장면부터 재생
      setShown(false)
      setSrc(url)
    }
    const first = setTimeout(play, 450) // 시트가 올라오는 동안은 기다렸다가 첫 윙크
    const again = setInterval(play, 15000) // 그다음부터 15초마다 한 번씩 윙크
    return () => { clearTimeout(first); clearInterval(again); if (url) URL.revokeObjectURL(url) }
  }, [])
  return (
    <span className="pc-wink">
      <img className="pc-poro-pic" src={WINK_STILL} alt="" aria-hidden="true" />
      {src && <img key={src} className={'pc-poro-pic pc-wink-anim' + (shown ? ' on' : '')} src={src} alt="" aria-hidden="true" onLoad={() => setShown(true)} />}
    </span>
  )
}

export default function PoroChat({ open, onClose }) {
  const { t, L, state } = useApp()
  const textColor = TEXT_COLOR[(state.teamTheme && state.teamId) || 'none'] || 'var(--point)'
  const nav = useNavigate()
  const [msgs, setMsgs] = useState([]) // { from: 'me'|'poro', text, id }
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const body = useRef(null)
  const drag = useRef(null)
  const answer = useRef(0) // 답을 기다리는 타이머
  // 닫으면 대화를 비워서, 다시 열 때 항상 첫 화면부터 시작해요
  useEffect(() => {
    if (open) return
    drag.current = null
    clearTimeout(answer.current)
    setMsgs([])
    setTyping(false)
    setText('')
  }, [open])

  // 손잡이와 제목만 끌 수 있게 해 대화 내용은 평소대로 스크롤한다.
  const startDrag = (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, y: e.clientY, track: [{ y: e.clientY, t: e.timeStamp }] }
  }
  const moveDrag = (e) => {
    if (drag.current?.id !== e.pointerId) return
    drag.current.track.push({ y: e.clientY, t: e.timeStamp })
    const sheet = e.currentTarget.parentElement
    sheet.style.transition = 'none'
    sheet.style.translate = '0 ' + Math.max(0, e.clientY - drag.current.y) + 'px'
  }
  const endDrag = (e) => {
    const start = drag.current
    if (start?.id !== e.pointerId) return
    drag.current = null
    const sheet = e.currentTarget.parentElement
    const dy = e.clientY - start.y
    // 손을 떼기 직전 0.1초의 속도: 아래로 휙 내리면 조금만 끌어도 끝까지 내려가고, 위로 휙 올리면 다시 올라가요
    const near = start.track.find((p) => e.timeStamp - p.t < 100)
    const v = near ? (e.clientY - near.y) / Math.max(16, e.timeStamp - near.t) : 0
    const close = e.type === 'pointerup' && v > -0.3 && (dy > Math.min(120, sheet.clientHeight * 0.18) || (dy > 24 && v > 0.3))
    sheet.style.transition = ''
    sheet.style.translate = close ? '0 100%' : ''
    if (close) {
      sheet.style.pointerEvents = 'none'
      sheet.parentElement.style.background = 'transparent' // 뒤의 어둠도 같이 걷혀요
      const finish = () => { if (sheet.isConnected) onClose() }
      const animations = sheet.getAnimations().filter(a => a.transitionProperty === 'translate')
      Promise.allSettled(animations.map(a => a.finished)).then(finish)
    }
  }

  useEffect(() => { body.current?.scrollTo({ top: body.current.scrollHeight, behavior: 'smooth' }) }, [msgs, typing])
  useEffect(() => {
    if (!open) return
    const key = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, onClose])

  // 질문 보내기: 내 말풍선 → 포로가 입력 중(…) → 답
  const ask = (q, id) => {
    if (typing) return
    setMsgs((m) => [...m, { from: 'me', text: q }])
    setTyping(true)
    answer.current = setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { from: 'poro', id }])
    }, 900)
  }
  const askId = (id) => ask(L(QA[id].q), id)
  const send = (e) => {
    e.preventDefault()
    const q = text.trim()
    if (!q) return
    setText('')
    ask(q, findAnswer(q))
  }
  const go = (to) => { onClose(); nav(to) }

  if (!open) return null
  return createPortal(
    <div className="pc-dim" onClick={onClose}>
      <section className="pc" style={{ '--pc-txt': textColor }} role="dialog" aria-modal="true" aria-label={t('poro.title')} onClick={(e) => e.stopPropagation()}>
        <div className="pc-drag" onPointerDown={startDrag} onPointerMove={moveDrag}
          onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
          <span className="pc-grab" />
          <header className="pc-head">
            <span className="pc-avatar"><PoroPic /></span>
            <h2>{t('poro.title')}</h2>
            <span className="pc-lang">{t('poro.answering')}</span>
            <button className="pc-x" onClick={onClose} aria-label={t('common.close')}>×</button>
          </header>
        </div>

        <div className="pc-body" ref={body}>
          {msgs.length === 0 ? (
            <div className="pc-hello">
              <WinkPoro />
              <h3>{t('poro.hello')}</h3>
              <p>{t('poro.helloSub')}</p>
              <small>{t('poro.often')}</small>
              <div className="pc-chips">
                {CHIPS.map((id) => <button key={id} onClick={() => askId(id)}><Tint text={L(QA[id].q)} word={L(KEYWORD[id])} /></button>)}
              </div>
            </div>
          ) : (
            <div className="pc-log" aria-live="polite">
              {msgs.map((m, i) => m.from === 'me' ? (
                <p key={i} className="pc-me">{m.text}</p>
              ) : (
                <div key={i} className="pc-poro">
                  {m.id ? (
                    <>
                      <p className="pc-bubble"><Rich text={L(QA[m.id].a)} onAsk={askId} /></p>
                      {QA[m.id].timeline && <Timeline onAsk={askId} />}
                      <div className="pc-acts">
                        {QA[m.id].actions.map((a) => (
                          <button key={a.label} onClick={() => go(a.to)}>{a.play && <i className="pc-play" aria-hidden="true" />}{t(a.label)}</button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="pc-bubble">{t('poro.unknown')}</p>
                      <div className="pc-acts">
                        {CHIPS.slice(0, 3).map((id) => <button key={id} onClick={() => askId(id)}>{L(QA[id].q)}</button>)}
                      </div>
                    </>
                  )}
                </div>
              ))}
              {typing && <p className="pc-typing" aria-label={t('poro.typing')}><i /><i /><i /></p>}
            </div>
          )}
        </div>

        {/* 대화가 시작되면 퀵메뉴가 채팅바 바로 위에 계속 떠 있어요 (옆으로 밀어서 더 보기) */}
        {msgs.length > 0 && (
          <div className="pc-chips pc-quick" role="group" aria-label={t('poro.often')}>
            {CHIPS.map((id) => <button key={id} onClick={() => askId(id)}><Tint text={L(QA[id].q)} word={L(KEYWORD[id])} /></button>)}
          </div>
        )}

        <form className="pc-input" onSubmit={send}>
          <label className="sr-only" htmlFor="pc-q">{t('poro.placeholder')}</label>
          <input id="pc-q" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('poro.placeholder')} maxLength={80} autoComplete="off" />
          <button type="submit" aria-label={t('poro.send')}>
            <svg width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 18V2M1.5 8.5 8 2l6.5 6.5" /></svg>
          </button>
        </form>
      </section>
    </div>,
    document.querySelector('.app') || document.body
  )
}
