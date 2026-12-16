// 입덕 테스트: 질문 3개에 답하면 어울리는 팀을 추천해요 (재미용)
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { PageHeader } from '../../components/Layout.jsx'
import { TeamLogo } from '../../components/Visuals.jsx'
import './quiz.css'

// 답마다 점수를 받는 팀
const QUESTIONS = [
  { id: 'q1', answers: [['a', ['t1', 'gen']], ['b', ['hle', 'dk']], ['c', ['bro', 'dns', 'bfx']]] },
  { id: 'q2', answers: [['a', ['t1', 'dk']], ['b', ['gen', 'kt']], ['c', ['ns', 'drx']]] },
  { id: 'q3', answers: [['a', ['t1', 'hle']], ['b', ['gen', 'ns']], ['c', ['kt', 'bfx', 'dk']]] },
]

export default function Quiz() {
  const { set, t, L, showToast } = useApp()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [score, setScore] = useState({})
  const done = step >= QUESTIONS.length
  const pick = (teams) => {
    setScore((s) => {
      const n = { ...s }
      teams.forEach((id) => (n[id] = (n[id] || 0) + 1))
      return n
    })
    setStep((x) => x + 1)
  }
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0]?.[0] || 't1'
  const team = teamById(best)
  return (
    <main className="qz page-enter top-grad">
      <PageHeader title={t('quiz.title')} round={false} />
      {!done ? (
        <section className="qz-body">
          <p className="qz-step">{step + 1} / {QUESTIONS.length}</p>
          <h1>{t(`quiz.${QUESTIONS[step].id}`)}</h1>
          <div className="qz-answers">
            {QUESTIONS[step].answers.map(([k, teams]) => (
              <button key={k} onClick={() => pick(teams)}>{t(`quiz.${QUESTIONS[step].id}.${k}`)}</button>
            ))}
          </div>
        </section>
      ) : (
        <section className="qz-body result">
          <p className="qz-step">{t('quiz.result')}</p>
          <TeamLogo id={team.id} size={110} />
          <h1>{t('quiz.match', { team: L(team.fullName) })}</h1>
          <p className="qz-desc">{t('quiz.resultDesc')}</p>
          <div className="qz-actions">
            <button className="btn btn-white btn-block" onClick={() => { set({ teamId: team.id, teamTheme: true }); showToast(t('team.picked', { team: L(team.name) }), t('team.pickedSub')); nav('/team') }}>
              {t('quiz.pick', { team: L(team.name) })}
            </button>
            <button className="btn btn-ghost btn-block" onClick={() => { setStep(0); setScore({}) }}>{t('quiz.retry')}</button>
          </div>
        </section>
      )}
    </main>
  )
}
