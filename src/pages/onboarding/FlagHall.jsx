import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TEAMS } from './flags/flagTeams.js'
import { LONG, SHORT } from './flags/cloth.js'
import { FlagMotion, paintAll, spot } from './flags/motion.js'

const files = import.meta.glob('./flags/logos/*.png', { eager: true, import: 'default' })
const load = (id) => new Promise((ok) => {
  const image = new Image()
  image.onload = image.onerror = () => ok(image)
  image.src = files[`./flags/logos/${id}.png`]
})
// 응원팀 화면에 오기 전에 깃발 그림을 미리 다 그려 둔다. 온보딩을 열 때만 그려서 다른 화면은 느려지지 않게
let ready
export const prepareFlags = () => (ready ??= Promise.all([Promise.all(TEAMS.map((team) => load(team.id))), document.fonts.load("700 12px 'Flag Name'", 'T1')]).then(([logos]) => paintAll(logos)))
// 화면에 실제로 보이는 크기에 맞춰 또렷하게
const sharp = (canvas) => Math.min((window.devicePixelRatio || 1) * canvas.getBoundingClientRect().width / 430 * 1.25, 4)

// 봉 양 끝의 촉
const TIPS = 'M6.4 15.9H4.6V17.9C3 18.2 1.6 19.7 0 21C1.6 22.3 3 23.8 4.6 24.1V26.1H6.4ZM69.6 15.9H71.4V17.9C73 18.2 74.4 19.7 76 21C74.4 22.3 73 23.8 71.4 24.1V26.1H69.6Z'

/* 깃발 10개. 천은 캔버스가 그리고(flags/), 봉 끝과 누르는 칸은 버튼이 맡는다 */
// picked: 고른 팀 id(없으면 null). 고른 팀을 다시 누르면 선택이 취소된다
export default function FlagHall({ picked, onPick, label, nameOf }) {
  const canvas = useRef(null)
  const [motion, setMotion] = useState(null)

  useLayoutEffect(() => {
    let live = true, made
    prepareFlags().then((pics) => {
      if (!live) return
      made = new FlagMotion(canvas.current, pics)
      made.resize(sharp(canvas.current))
      made.start()
      setMotion(made)
    })
    return () => { live = false; made?.stop() }
  }, [])

  useEffect(() => {
    if (!motion) return
    const fit = () => motion.resize(sharp(canvas.current))
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [motion])
  useEffect(() => { motion?.pick(TEAMS.findIndex((team) => team.id === picked)) }, [motion, picked])

  return (
    <div className="onb-hall" role="group" aria-label={label}>
      <canvas ref={canvas} />
      <svg width="0" height="0" aria-hidden="true">
        <linearGradient id="round" gradientUnits="userSpaceOnUse" x1="0" y1="16" x2="0" y2="26">
          <stop offset="0" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".6" stopColor="#000" stopOpacity=".05" />
          <stop offset="1" stopColor="#000" stopOpacity=".45" />
        </linearGradient>
      </svg>
      {TEAMS.map((team, i) => {
        const { x, y } = spot(i), on = team.id === picked
        return (
          <button
            key={team.id}
            className={`onb-flag${on ? ' on' : ''}${picked && !on ? ' dim' : ''}`}
            aria-label={nameOf(team.name)}
            aria-pressed={on}
            style={{ left: x - 7, top: y - 21, height: 21 + (on ? LONG : SHORT) }}
            onClick={() => onPick(on ? null : team.id)}
          >
            <svg width="76" height="30" viewBox="0 0 76 30" aria-hidden="true">
              <path className="onb-tip" d={TIPS} />
              <path d={TIPS} fill="url(#round)" />
            </svg>
          </button>
        )
      })}
    </div>
  )
}
