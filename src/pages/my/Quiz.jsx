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
  const [style, setStyle] = useState(null)
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = box.current
      const scale = Math.min(w / 430, h / 932)
      const side = (w - 430 * scale) / 2
      // --side-gap, --end-gap: 시안 바깥에 남는 자리 (그만두기 화면의 배경 그림을 여기까지 채워요)
      setStyle({ left: side, transform: `scale(${scale})`, '--side-gap': `${side / scale}px`, '--end-gap': `${h / scale - 932}px` })
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return <main className="quiz-fit" ref={box}>{style && <div style={style}>{children}</div>}</main>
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
          <button className="btn btn-white btn-block" onClick={() => { set({ teamId: team.id, teamTheme: true }); showToast(t('team.picked', { team: L(team.name) }), t('team.pickedSub')); nav('/team') }}>
            {t('quiz.pick', { team: L(team.name) })}
          </button>
          <button className="btn btn-ghost btn-block" onClick={() => setResult(null)}>{t('quiz.retry')}</button>
        </div>
      </section>
    </main>
  )
}
