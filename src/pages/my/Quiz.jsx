// 입덕 테스트: 챔피언 다섯 명의 질문(quiz 폴더, 팀원 시안)에 답하면 어울리는 팀을 추천해요
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { PageHeader } from '../../components/Layout.jsx'
import { TeamLogo } from '../../components/Visuals.jsx'
import QuizTest from './quiz/QuizTest.jsx'
import { QUESTIONS, pickTeam } from './quiz/quizData.js'
import './quiz.css'

// 질문 화면은 시안 크기(430×932)로 그려져 있어요. 휴대폰 화면에 다 들어오게 비율 그대로 줄여요
function QuizFit({ children }) {
  const box = useRef(null)
  const bar = useRef(null) // 공통 상단바 높이(--top-h)를 재는 빈 칸
  const [style, setStyle] = useState(null)
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = box.current
      const top = bar.current.offsetHeight
      // 상단바(시안의 위에서 103까지)는 줄이지 않고 다른 화면과 같은 높이로 두고, 그 아래 그림만 남은 자리에 맞춰요
      const scale = Math.min(w / 430, (h - top) / (932 - 103))
      const side = (w - 430 * scale) / 2
      const y = top - 103 * scale
      // --side-gap, --end-gap: 시안 바깥에 남는 자리 (그만두기 화면의 배경 그림을 여기까지 채워요)
      setStyle({ left: side, top: y, '--s': scale, '--w': `${w}px`, '--y': `${-y / scale}px`, transform: `scale(${scale})`, '--side-gap': `${side / scale}px`, '--end-gap': `${(h - y) / scale - 932}px` })
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return <main className="quiz-fit" ref={box}><i ref={bar} style={{ position: 'absolute', height: 'var(--top-h)' }} />{style && <div style={style}>{children}</div>}</main>
}

export default function Quiz() {
  const { set, t, L, showToast } = useApp()
  const nav = useNavigate()
  const [result, setResult] = useState(null) // 다 답하면 어울리는 팀 id

  // 다음 질문 그림을 미리 받아 두기
  useEffect(() => {
    QUESTIONS.forEach((q) => [q.image, q.bg].forEach((src) => { new Image().src = src }))
  }, [])

  if (!result) {
    return (
      <QuizFit>
        <QuizTest
          onFinish={(answers) => setResult(pickTeam(answers).team)}
          onExit={() => (history.length > 1 ? nav(-1) : nav('/my'))}
        />
      </QuizFit>
    )
  }

  const team = teamById(result)
  return (
    <main className="quiz-end page-enter top-grad">
      <PageHeader title={t('quiz.title')} round={false} />
      <section>
        <p className="quiz-end-label">{t('quiz.result')}</p>
        <TeamLogo id={team.id} size={110} />
        <h1>{t('quiz.match', { team: L(team.fullName) })}</h1>
        <p className="quiz-end-desc">{t('quiz.resultDesc')}</p>
        <div className="quiz-end-actions">
          <button className="btn btn-white btn-block" onClick={() => { set({ teamId: team.id }); showToast(t('team.picked', { team: L(team.name) }), t('team.pickedSub')); nav('/team') }}>
            {t('quiz.pick', { team: L(team.name) })}
          </button>
          <button className="btn btn-ghost btn-block" onClick={() => setResult(null)}>{t('quiz.retry')}</button>
        </div>
      </section>
    </main>
  )
}
