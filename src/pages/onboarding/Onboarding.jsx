// 온보딩 (확정안): ① 첫 화면 A(영상 + 그 자리 로그인) → ② 국가/언어 C-3(LED 인사말) → ③ 닉네임 A → ④ 응원팀 D(소환사 배너)
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp, COUNTRIES, LANGS } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { TeamLogo, img } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import LedHello from './LedHello.jsx'
import './onboarding.css'

// 팀 선택 화면 순서 (피그마 기준)
const TEAM_ORDER = ['t1', 'gen', 'hle', 'dk', 'kt', 'drx', 'bfx', 'ns', 'bro', 'dns']
// 소환사 배너: 로고 색이 깃발 색과 비슷해서 안 보이는 팀은, 고르면 로고를 흰색으로 바꿔요
const MONO_LOGO = ['dns']
// 지금 펜타가 준비한 팀은 T1 · 디플러스 기아 · 젠지뿐이에요. 다른 팀은 골라도 다음으로 안 넘어가요.
const READY = ['t1', 'dk', 'gen']
// 언어마다 그 언어의 인사말 (LED 전광판에 떠요)
const HELLO = { ko: '안녕하세요', en: 'Hello', zh: '你好', vi: 'Xin chào' }
// 닉네임: 이미 있는 이름(예시) · 주사위 추천 · 입력칸에 저절로 쳐지는 추천
const TAKEN = ['faker', '페이커', '아름', 'admin']
const RAND = { ko: ['펜타킬장인', '바론스틸러', '한타요정', '드래곤사냥꾼', '와드지킴이', '정글의왕', '미드차이', '넥서스지기'], other: ['PentaKill', 'BaronSteal', 'TeamfightFairy', 'DragonHunter', 'WardKeeper', 'JungleKing', 'MidDiff'] }
const TYPE_WORDS = { ko: ['미드차이', '정글의왕', '펜타킬장인', '바론스틸러', '한타요정'], other: ['MidDiff', 'JungleKing', 'PentaKill', 'BaronSteal'] }
const STEPS = ['splash', 'locale', 'nick', 'team']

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

export default function Onboarding() {
  const nav = useNavigate()
  const { state, set, t, L, showToast } = useApp()
  const [params] = useSearchParams()
  // 마이 → 내 응원팀에서 오면(?step=team) 응원팀 고르기부터 보여줘요
  const fromMy = params.get('step') === 'team'
  const [step, setStep] = useState(fromMy ? 'team' : 'splash')
  const go = (s) => setStep(s)
  const back = () => (fromMy && step === 'team' ? nav(-1) : go(STEPS[STEPS.indexOf(step) - 1]))

  // ① 첫 화면: 시작하기 → 그 자리에 로그인 버튼 3개가 차례로 나타나요 (영상은 계속 재생)
  const [loginOpen, setLoginOpen] = useState(false)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!loginOpen) return
    const ids = [1, 2, 3].map((n) => setTimeout(() => setShown(n), 40 + (n - 1) * 80))
    return () => ids.forEach(clearTimeout)
  }, [loginOpen])

  // ② 국가/언어: 언어를 고르면 앱 전체가 그 언어로 바뀌고, 그 언어를 쓰는 지역만 남아요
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

  // ④ 응원팀: 누르면 그 깃발만 펼쳐지고, 한 번 더 누르거나 아래 버튼으로 시작
  const [pick, setPick] = useState(null)
  const pickedTeam = pick ? teamById(pick) : null
  const finish = () => {
    set({ onboarded: true })
    nav('/home', { replace: true })
  }
  const applyTeam = () => {
    if (!READY.includes(pick)) return showToast(t('onb.notReady'))
    set({ teamId: pick, teamTheme: true })
    finish()
  }
  const choose = (id) => (pick === id ? applyTeam() : setPick(id))
  const skip = () => {
    set({ teamId: null })
    finish()
  }

  if (step === 'splash') {
    return (
      <main className={'onb-splash' + (loginOpen ? ' inline-on' : '')}>
        <video className="onb-video" src={img('../videos/onb-loop.mp4')} poster={img('onboarding/loop.jpg')} autoPlay muted playsInline loop aria-hidden="true" />
        <div className="onb-shade" aria-hidden="true" />
        <div className="onb-brand">
          <img src={img('penta-logo.svg')} alt="PENTA" />
          <p>{t('onb.slogan')}</p>
        </div>
        <div className="onb-sfoot">
          {!loginOpen ? (
            <button className="onb-sbtn" onClick={() => setLoginOpen(true)}>{t('onb.start')}</button>
          ) : (
            <div className="onb-lbtns">
              {[['google', 'onb.google'], ['riot', 'onb.riot'], ['apple', 'onb.apple']].map(([k, key], i) => (
                <button key={k} className={'onb-l-' + k + (shown > i ? ' in' : '')} onClick={() => go('locale')}>{t(key)}</button>
              ))}
            </div>
          )}
        </div>
      </main>
    )
  }

  return (
    <main className="onb">
      <div className="onb-head">
        <button className="onb-back" onClick={back} aria-label={t('common.back')}>
          <Icon name="back" size={22} />
        </button>
        <span />
        {step === 'team' ? <button className="onb-skip" onClick={skip}>{t('onb.skip')}</button> : <span className="onb-back" />}
      </div>

      {step === 'locale' && (
        <section className="onb-body page-enter">
          <Progress n={1} />
          <h1 className="onb-h1">{t('onb.langTitle')}</h1>
          <p className="onb-p">{t('onb.langDesc')}</p>
          <LedHello text={HELLO[state.lang]} all={Object.values(HELLO)} lang={state.lang} />
          <div className="onb-seg" role="tablist">
            {LANGS.map((l) => (
              <button key={l.id} role="tab" aria-selected={state.lang === l.id} className={state.lang === l.id ? 'on' : ''} onClick={() => pickLang(l.id)}>{l.label}</button>
            ))}
          </div>
          <p className="onb-lab">{t('set.region')}</p>
          <div className="onb-reg" key={state.lang}>
            {regions.map((c, i) => (
              <button key={c.id} lang={c.id === 'hk' || c.id === 'tw' ? 'zh-Hant' : undefined} className={region === c.id ? 'on' : ''} aria-pressed={region === c.id} style={{ animationDelay: i * 60 + 'ms' }} onClick={() => setRegion(c.id)}>
                <img className="onb-flag" src={img(`flags/${c.code.toLowerCase()}.svg`)} alt="" /><span className="onb-reg-name">{c.native}</span><small>{c.code}</small>
              </button>
            ))}
          </div>
          <div className="onb-sfoot2">
            <button className="onb-nextbtn" disabled={!region} onClick={() => { set({ country: region }); go('nick') }}>{t('common.next')}</button>
          </div>
        </section>
      )}

      {step === 'nick' && (
        <section className="onb-body page-enter">
          <Progress n={2} />
          <h1 className="onb-h1">{t('onb.nickTitle')}</h1>
          <p className="onb-p">{t('onb.nickDesc')}</p>
          <div className="onb-field">
            <input
              className={'onb-inp' + (check === 'ok' ? ' ok' : check === 'bad' || check === 'taken' ? ' bad' : '')}
              value={nick}
              maxLength={12}
              placeholder={ph}
              autoComplete="off"
              aria-label={t('onb.nickTitle')}
              onFocus={stopTyping}
              onChange={(e) => { stopTyping(); setNick(e.target.value) }}
            />
            <span className="onb-cnt">{s.length}/12</span>
            <button className={'onb-dice' + (rolling ? ' roll' : '')} onClick={roll} aria-label={t('onb.dice')}>🎲</button>
          </div>
          <p className={'onb-msg' + (check === 'ok' ? ' ok' : check === 'bad' || check === 'taken' ? ' bad' : '')}>{msg}</p>
          <div className="onb-rules">
            <span className={okLen ? 'on' : ''}>{t('onb.rule1')}</span>
            <span className={okChar ? 'on' : ''}>{t('onb.rule2')}</span>
            <span className={check === 'ok' ? 'on' : ''}>{t('onb.rule3')}</span>
          </div>
          <div className="onb-sfoot2">
            <button className="onb-nextbtn" disabled={check !== 'ok'} onClick={() => { set({ nickname: s }); go('team') }}>{t('common.next')}</button>
          </div>
        </section>
      )}

      {step === 'team' && (
        <section className="onb-body onb-teamstep page-enter" style={pickedTeam ? { '--pc': pickedTeam.color } : undefined}>
          <h1 className="onb-title center">{t('onb.teamTitle')}</h1>
          <p className="onb-desc center">{t('onb.teamDesc')}</p>
          {/* 소환사 배너: 누르면 그 깃발만 길게 펼쳐지며 팀 색과 로고가 드러나요 */}
          {pick && <div className="onb-team-out" onClick={() => setPick(null)} aria-hidden="true" />}
          <ul className={'onb-banners' + (pick ? ' has-pick' : '')}>
            {TEAM_ORDER.map((id) => {
              const tm = teamById(id)
              const on = pick === id
              return (
                <li key={id} className={'onb-banner' + (on ? ' on' : '') + (MONO_LOGO.includes(id) ? ' mono' : '')} style={{ '--tc': tm.color }}>
                  <svg className="onb-banner-rod" viewBox="0 0 76 30" aria-hidden="true">
                    {/* 롤 배너 막대 모양: 가로 막대 + 양 끝 창날 + 가운데 뾰족 장식. 천과 같은 평면 그림체 */}
                    <path className="onb-rod-bar" d="M9 19.5h58v4H9z" />
                    <path className="onb-rod-metal" d="M1 21.5 9 17.5v8zM75 21.5 67 17.5v8zM38 1l5 13-5 3-5-3z" />
                    <path className="onb-rod-metal" d="M29 15.5 38 21l9-5.5-2 9.5-7 4.5-7-4.5z" />
                  </svg>
                  <button className="onb-banner-flag" onClick={() => choose(id)} aria-pressed={on} aria-label={L(tm.fullName)}>
                    <span className="onb-banner-logo"><TeamLogo id={id} size={40} optical /></span>
                    {on && <span className="onb-banner-name">{tm.abbr}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="onb-cta">
            {/* 안 고르면 보라색 "아직 응원 팀이 없어요"(라이트 팬으로 시작), 고르면 팀 색 "○○ 응원 시작" */}
            <button className="onb-start" onClick={pickedTeam ? applyTeam : skip} style={pickedTeam ? { '--tc': pickedTeam.color } : undefined}>
              {pickedTeam ? t('onb.cheerStart', { team: pickedTeam.id === 't1' || pickedTeam.id === 'gen' ? L(pickedTeam.name) : L(pickedTeam.fullName) }) : t('onb.noTeam')}
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
