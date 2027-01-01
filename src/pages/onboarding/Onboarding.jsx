// 온보딩: ① 첫 화면(영상 + 그 자리 로그인) → ② 언어 · 지역(LED 인사말) → ③ 닉네임 → ④ 응원팀(깃발)
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp, COUNTRIES, LANGS } from '../../store.jsx'
import LedHello from './LedHello.jsx'
import FlagHall, { prepareFlags } from './FlagHall.jsx'
import Fit from './Fit.jsx'
import TEXT from './text.js'
import { TEAMS } from './flags/flagTeams.js'
import back from './icons/back.svg'
import dice from './icons/dice.svg'
import google from './icons/google.svg'
import riot from './icons/riot.svg'
import apple from './icons/apple.svg'
import './onboarding.css'

// 지금 펜타가 준비한 팀은 T1 · 디플러스 기아 · 젠지뿐이에요. 다른 팀은 골라도 다음으로 안 넘어가요.
const READY = ['t1', 'dk', 'gen']
// 언어마다 그 언어의 인사말 (LED 전광판에 떠요)
const HELLO = { ko: '안녕하세요', en: 'Hello', zh: '你好', vi: 'Xin chào' }
// 닉네임: 이미 있는 이름(예시) · 주사위 추천 · 입력칸에 저절로 쳐지는 추천
const TAKEN = ['faker', '페이커', '아름', 'admin']
const RAND = { ko: ['펜타킬장인', '바론스틸러', '한타요정', '드래곤사냥꾼', '와드지킴이', '정글의왕', '미드차이', '넥서스지기'], other: ['PentaKill', 'BaronSteal', 'TeamfightFairy', 'DragonHunter', 'WardKeeper', 'JungleKing', 'MidDiff'] }
const TYPE_WORDS = { ko: ['미드차이', '정글의왕', '펜타킬장인', '바론스틸러', '한타요정'], other: ['MidDiff', 'JungleKing', 'PentaKill', 'BaronSteal'] }
const STEPS = ['splash', 'locale', 'nick', 'team']
const LOGINS = [['google', google], ['riot', riot], ['apple', apple]]

// 한글을 자판 치듯 나눠요 (미 → ㅁ, 미 / 드 → 미ㄷ, 미드 …)
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
function typeSteps(word) {
  const out = []
  let done = ''
  for (const ch of word) {
    const c = ch.charCodeAt(0) - 0xac00
    if (c >= 0 && c < 11172) {
      const l = Math.floor(c / 588), v = Math.floor((c % 588) / 28), tail = c % 28
      out.push(done + CHO[l])
      out.push(done + String.fromCharCode(0xac00 + l * 588 + v * 28))
      if (tail) out.push(done + ch)
    } else out.push(done + ch)
    done += ch
  }
  return out
}

function Progress({ n }) {
  return (
    <div className="onb-prog" aria-hidden="true">
      {[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}
    </div>
  )
}

function Rule({ ok, children }) {
  return (
    <li className={ok ? 'on' : ''}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12L10 17L20 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </li>
  )
}

export default function Onboarding() {
  return <Fit><Steps /></Fit>
}

function Steps() {
  const nav = useNavigate()
  const { state, set, t: appText, L, showToast } = useApp()
  const t = (key, vars) => {
    const own = TEXT[state.lang]?.[key]
    return own ? own.replace('{team}', vars?.team) : appText(key, vars)
  }
  useEffect(() => { prepareFlags() }, [])
  const [params] = useSearchParams()
  // 마이 → 내 응원팀에서 오면(?step=team) 응원팀 고르기부터 보여줘요
  const fromMy = params.get('step') === 'team'
  const [step, setStep] = useState(fromMy ? 'team' : 'splash')
  const goBack = () => (fromMy && step === 'team' ? nav(-1) : setStep(STEPS[STEPS.indexOf(step) - 1]))

  // ① 첫 화면: 시작하기 → 그 자리에 로그인 버튼 3개가 차례로 나타나요 (영상은 계속 재생)
  const [loginOpen, setLoginOpen] = useState(false)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!loginOpen) return
    const ids = [1, 2, 3].map((n) => setTimeout(() => setShown(n), 40 + (n - 1) * 80))
    return () => ids.forEach(clearTimeout)
  }, [loginOpen])

  // ② 국가/언어: 언어를 고르면 앱 전체가 그 언어로 바뀌고, 그 언어를 쓰는 지역만 남아요. 지역이 하나뿐이면 저절로 골라져요
  const regions = COUNTRIES.filter((c) => c.lang === state.lang)
  const [region, setRegion] = useState(() => (regions.length === 1 ? regions[0].id : null))
  const pickLang = (lang) => {
    if (lang === state.lang) return
    const list = COUNTRIES.filter((c) => c.lang === lang)
    set({ lang })
    setRegion(list.length === 1 ? list[0].id : null)
  }

  // ③ 닉네임
  const [nick, setNick] = useState(state.nickname || '')
  const [check, setCheck] = useState('') // '' · short · bad · checking · taken · ok
  const [ph, setPh] = useState(' ')
  const [rolling, setRolling] = useState(false)
  const typing = useRef(true)
  const s = nick.trim()
  const okLen = s.length >= 2
  const okChar = s.length > 0 && /^[가-힣a-zA-Z0-9]*$/.test(s)
  useEffect(() => {
    if (!s) return setCheck('')
    if (!okChar) return setCheck('bad')
    if (!okLen) return setCheck('short')
    setCheck('checking')
    const id = setTimeout(() => setCheck(TAKEN.includes(s.toLowerCase()) ? 'taken' : 'ok'), 450)
    return () => clearTimeout(id)
  }, [s, okChar, okLen])
  // 입력칸 안내 글자에 추천 닉네임이 차르륵 쳐졌다 지워지기를 반복해요. 입력칸을 누르면 멈춰요
  useEffect(() => {
    if (step !== 'nick' || !typing.current) return
    const words = TYPE_WORDS[state.lang === 'ko' ? 'ko' : 'other']
    let wi = 0, timer, alive = true
    const run = () => {
      const st = state.lang === 'ko' ? typeSteps(words[wi++ % words.length]) : [...words[wi++ % words.length]].map((_, i, a) => a.slice(0, i + 1).join(''))
      let i = 0
      const typeNext = () => {
        if (!alive) return
        if (i < st.length) { setPh(st[i++]); timer = setTimeout(typeNext, 70) } else timer = setTimeout(erase, 1300)
      }
      let cur = [...st[st.length - 1]]
      const erase = () => {
        if (!alive) return
        if (cur.length) { cur.pop(); setPh(cur.join('') || ' '); timer = setTimeout(erase, 45) } else timer = setTimeout(run, 300)
      }
      typeNext()
    }
    setPh(' ')
    timer = setTimeout(run, 500)
    return () => { alive = false; clearTimeout(timer) }
  }, [step, state.lang])
  const stopTyping = () => { typing.current = false; setPh(t('onb.nickPh')) }
  const roll = () => {
    stopTyping()
    setRolling(false)
    requestAnimationFrame(() => setRolling(true))
    const list = RAND[state.lang === 'ko' ? 'ko' : 'other']
    setNick(list[Math.floor(Math.random() * list.length)])
  }
  const msg = { bad: t('onb.nickBadChar'), short: t('onb.nickShort'), checking: t('onb.nickChecking'), taken: t('onb.nickTaken'), ok: t('onb.nickOk') }[check]

  // ④ 응원팀: 누르면 그 깃발만 팀 색으로 펼쳐지고, 한 번 더 누르면 취소돼요
  const [pick, setPick] = useState(null)
  const pickedTeam = TEAMS.find((team) => team.id === pick)
  const finish = () => {
    set({ onboarded: true })
    nav('/home', { replace: true })
  }
  const start = () => {
    if (!READY.includes(pick)) return showToast(t('onb.notReady'))
    set({ teamId: pick })
    finish()
  }

  // 건너뛰기: 그 단계만 넘어가요. 응원팀에서는 응원팀 없이 끝나요
  const skip = () => {
    if (step === 'locale') return setStep('nick')
    if (step === 'nick') return setStep('team')
    set({ teamId: null })
    finish()
  }

  if (step === 'splash') {
    return (
      <main className={'onb-splash' + (loginOpen ? ' login' : '')}>
        <video src="videos/onb-loop.mp4" poster="images/onboarding/loop.jpg" autoPlay muted playsInline loop aria-hidden="true" />
        <div className="onb-shade" aria-hidden="true" />
        <div className="onb-brand">
          <img src="images/penta-logo.svg" alt="PENTA" />
          <p>{t('onb.slogan')}</p>
        </div>
        <div className="onb-splash-foot">
          {!loginOpen
            ? <button className="onb-btn" onClick={() => setLoginOpen(true)}>{t('onb.start')}</button>
            : LOGINS.map(([id, icon], i) => (
              <button key={id} className={`onb-btn onb-login ${id}${shown > i ? ' in' : ''}`} onClick={() => setStep('locale')}>
                <img src={icon} alt="" /><span>{t('onb.' + id)}</span>
              </button>
            ))}
        </div>
      </main>
    )
  }

  return (
    <main className="onb">
      <header className="onb-head">
        <button className="onb-back" onClick={goBack} aria-label={t('common.back')}><img src={back} alt="" /></button>
        <button className="onb-skip" onClick={skip}>{t('onb.skip')}</button>
      </header>
      <Progress n={STEPS.indexOf(step)} />

      {step === 'locale' && (
        <section className="onb-step" key="locale">
          <h1>{t('onb.langTitle')}</h1>
          <LedHello text={HELLO[state.lang]} all={Object.values(HELLO)} lang={state.lang} />
          <div className="onb-langs" role="tablist">
            {LANGS.map((l) => (
              <button key={l.id} role="tab" aria-selected={state.lang === l.id} onClick={() => pickLang(l.id)}>{l.label}</button>
            ))}
          </div>
          <h2>{t('set.region')}</h2>
          <div className="onb-regions" key={state.lang}>
            {regions.map((c, i) => (
              <button key={c.id} lang={c.id === 'hk' || c.id === 'tw' ? 'zh-Hant' : undefined} className={region === c.id ? 'on' : ''} aria-pressed={region === c.id} style={{ animationDelay: i * 60 + 'ms' }} onClick={() => setRegion(c.id)}>
                <img src={`images/flags/${c.id}.svg`} alt="" /><span>{c.native}</span><small>{c.code}</small>
              </button>
            ))}
          </div>
          <button className="onb-btn" disabled={!region} onClick={() => { set({ country: region }); setStep('nick') }}>{t('common.next')}</button>
        </section>
      )}

      {step === 'nick' && (
        <section className="onb-step" key="nick">
          <h1>{t('onb.nickTitle')}</h1>
          <div className="onb-field">
            <input
              className={check === 'ok' ? 'ok' : check === 'bad' || check === 'taken' ? 'bad' : ''}
              value={nick}
              maxLength={12}
              placeholder={ph}
              autoComplete="off"
              aria-label={t('onb.nickTitle')}
              onFocus={stopTyping}
              onChange={(e) => { stopTyping(); setNick(e.target.value) }}
            />
            <span className="onb-count" aria-hidden="true">{nick.length}/12</span>
            <button className={rolling ? 'roll' : ''} onClick={roll} aria-label={t('onb.dice')}><img src={dice} alt="" /></button>
          </div>
          <div role="status">{msg && <p className={'onb-msg ' + check}>{msg}</p>}</div>
          <ul className="onb-rules">
            <Rule ok={okLen}>{t('onb.rule1')}</Rule>
            <Rule ok={okChar}>{t('onb.rule2')}</Rule>
            <Rule ok={check === 'ok'}>{t('onb.rule3')}</Rule>
          </ul>
          <button className="onb-btn" disabled={check !== 'ok'} onClick={() => { set({ nickname: s }); setStep('team') }}>{t('common.next')}</button>
        </section>
      )}

      {step === 'team' && (
        <section className="onb-step" key="team">
          <h1>{t('onb.teamTitle')}</h1>
          <FlagHall picked={pick} onPick={setPick} label={t('onb.teamTitle')} nameOf={L} />
          <button className="onb-btn" onClick={pickedTeam ? start : skip} style={pickedTeam && { background: pickedTeam.color, color: pickedTeam.ink }}>
            {pickedTeam ? t('onb.cheerStart', { team: L(pickedTeam.name) }) : t('onb.noTeam')}
          </button>
        </section>
      )}
    </main>
  )
}
