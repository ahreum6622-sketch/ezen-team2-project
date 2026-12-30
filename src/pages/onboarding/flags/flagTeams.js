// 깃발이 걸린 순서(왼쪽 위 → 오른쪽 아래)와 깃발에만 쓰는 값. 이름은 data/teams.js
// color: 깃발과 시작 버튼에만 쓰는 팀 컬러(앱 전체 팀 색은 data/teams.js), flag: 깃발에 새기는 이름, ink: 팀 컬러 위 글자색, logo: 깃발 안 로고 크기
import { teamById } from '../../../data/teams.js'

const DARK = '#0c0c0c', LIGHT = '#f5f5f5'
export const TEAMS = [
  { id: 't1', color: '#E4002B', flag: 'T1', ink: LIGHT, logo: [48, 48] },
  { id: 'gen', color: '#D4B780', flag: 'GEN', ink: DARK, logo: [36, 30] },
  { id: 'hle', color: '#FF6B01', flag: 'HLE', ink: DARK, logo: [48, 19] },
  { id: 'dk', color: '#0EC7B5', flag: 'DK', ink: DARK, logo: [48, 16] },
  { id: 'kt', color: '#FF3633', flag: 'KT', ink: DARK, logo: [40, 28] },
  { id: 'drx', color: '#5A8DFF', flag: 'DRX', ink: DARK, logo: [30, 29] },
  { id: 'bfx', color: '#FFB701', flag: 'BNK', ink: DARK, logo: [48, 48] },
  { id: 'ns', color: '#970005', flag: 'NS', ink: LIGHT, logo: [48, 48] },
  { id: 'bro', color: '#00492B', flag: 'BRO', ink: LIGHT, logo: [48, 48] },
  { id: 'dns', color: '#0A52EC', flag: 'DNS', ink: LIGHT, logo: [20, 38] },
].map((t) => ({ ...t, name: teamById(t.id).name }))

export const FLAG_DIM = 0.45  // 다른 팀을 골랐을 때 나머지 깃발 투명도

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export const mix = (hex, to, k) => '#' + rgb(hex).map((c) => Math.round(c + (to - c) * k).toString(16).padStart(2, '0')).join('')
