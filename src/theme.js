// 앱 색 테마
// - 라이트 팬 모드(응원팀 없음 또는 팀 테마 끔): 피그마 '팀 미선택 화면'의 보라색
// - 팀 모드: 응원팀 상징색으로 아래 변수들을 자동으로 만들어요
import { teamById } from './data/teams.js'

// 펜타 고정 보라 (라이트팬 버튼색). 팀 모드여도 바뀌지 않아요 — 온보딩 버튼 등에 써요
const BRAND = '#7246E8'

const LIGHT_FAN = {
  '--brand': BRAND,
  '--point': BRAND, // 선택된 버튼·칩 배경 (라이트팬 버튼색, 바론+장로 보라)
  '--on-point': '#fff', // --point 배경 위에 쓰는 글자
  '--point-line': '#A497F2', // 탭 표시줄, 강조 선, 강조 글자
  '--tab-on': '#B296FF', // 하단바에서 고른 탭 (피그마 '하단바 섹션')
  '--point-tint': '#CFC8FF', // 연한 강조 글자
  '--point-ink': '#352873', // 흰 배경 위에 쓰는 강조 글자
  '--top': '#352873', // 화면 위쪽 그라데이션 시작색
  '--top-mid': 'rgba(30, 22, 68, 0.8)',
  '--bg': '#0B0A10', // 화면 바탕
  '--card': '#15131F', // 카드 바탕
  '--card-2': '#24213A', // 한 단계 밝은 카드
}

const hexToRgb = (hex) => {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
// a 색을 b 색 쪽으로 t 만큼 섞기 (t=0 → a, t=1 → b)
const mix = (a, b, t) => {
  const A = hexToRgb(a)
  const B = hexToRgb(b)
  return toHex(A.map((v, i) => v + (B[i] - v) * t))
}

// 팀 색이 밝으면(젠지·디플러스 기아) 그 위의 글자는 검정, 진하면(T1) 흰색
const inkOn = (hex) => {
  const [r, g, b] = hexToRgb(hex)
  return (r * 299 + g * 587 + b * 114) / 1000 > 135 ? '#0b0b0d' : '#fff'
}

export function themeVars(team) {
  if (!team) return LIGHT_FAN
  const c = team.color
  const [r, g, b] = hexToRgb(mix(c, '#000000', 0.55))
  return {
    '--brand': BRAND,
    '--point': c,
    '--on-point': inkOn(c),
    '--point-line': mix(c, '#FFFFFF', 0.3),
    '--tab-on': mix(c, '#FFFFFF', 0.3),
    '--point-tint': mix(c, '#FFFFFF', 0.72),
    '--point-ink': mix(c, '#000000', 0.35),
    '--top': mix(c, '#000000', inkOn(c) === '#fff' ? 0.45 : 0.52), // 밝은 팀 색은 조금 더 어둡게 (흰·회색 글씨가 잘 보이게)
    '--top-mid': `rgba(${r}, ${g}, ${b}, 0.8)`,
    '--bg': mix(c, '#000000', 0.92),
    '--card': mix(c, '#141416', 0.9),
    '--card-2': mix(c, '#26262A', 0.82),
  }
}

// 지금 화면에 적용할 팀 (팀 테마를 끄면 null → 라이트 팬 색)
export function activeTeam(state) {
  if (!state.teamId || !state.teamTheme) return null
  return teamById(state.teamId)
}

// 팀 색 그라데이션 (선수 카드, 썸네일 등)
export function teamGradient(team, deep = 0.88) {
  if (!team) return 'linear-gradient(180deg, #352873, #1A1433)'
  return `linear-gradient(180deg, ${team.color} 0%, ${mix(team.color, '#000000', 0.45)} 60%, ${mix(team.color, '#000000', deep)} 100%)`
}

export { mix }
