// 입덕 테스트: 시작 → 질문 5개 → 분석 중 → 결과 (화면은 ipdeok-test 폴더, 팀원 확정본)
// 여기서는 앱과 이어 주기만 해요. 응원하기 → 응원팀 저장 후 팀 화면, 나중에 하기 → 들어오기 전 화면
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import IpdeokTest from './ipdeok-test/IpdeokTest.jsx'
import { questions } from './ipdeok-test/data/questions.js'
import './quiz.css'

export default function Quiz() {
  const { state, set, t, L, showToast } = useApp()
  const nav = useNavigate()

  // 질문 그림을 미리 받아 두기 (넘어갈 때 빈 칸이 보이지 않게)
  useEffect(() => {
    questions.forEach((q) => [q.image, q.background].forEach((src) => { new Image().src = src }))
  }, [])

  const cheer = (id) => {
    set({ teamId: id })
    showToast(t('team.picked', { team: L(teamById(id).name) }), t('team.pickedSub'))
    nav('/team')
  }
  const later = () => (window.history.state?.idx > 0 ? nav(-1) : nav('/my'))

  return (
    <main className="quiz-fit">
      <IpdeokTest lang={state.lang} onCheer={cheer} onLater={later} />
    </main>
  )
}
