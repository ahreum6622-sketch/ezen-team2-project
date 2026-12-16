import { PLAYERS } from './players.js'
// 경기 일정·결과 (시안용 예시 데이터, 시간은 모두 한국 시간)
// status: done 종료 · live 진행 중 · upcoming 예정
import { TODAY } from '../time.js'

const S = {
  r3: { ko: '정규 3R', en: 'Regular R3', zh: '常规赛 第3轮', vi: 'Vòng bảng R3', long: { ko: '정규 시즌 · 3라운드', en: 'Regular Season · Round 3', zh: '常规赛 · 第3轮', vi: 'Vòng bảng · Vòng 3' } },
  r4: { ko: '정규 4R', en: 'Regular R4', zh: '常规赛 第4轮', vi: 'Vòng bảng R4', long: { ko: '정규 시즌 · 4라운드', en: 'Regular Season · Round 4', zh: '常规赛 · 第4轮', vi: 'Vòng bảng · Vòng 4' } },
  r2: { ko: '정규 2R', en: 'Regular R2', zh: '常规赛 第2轮', vi: 'Vòng bảng R2', long: { ko: '정규 시즌 · 2라운드', en: 'Regular Season · Round 2', zh: '常规赛 · 第2轮', vi: 'Vòng bảng · Vòng 2' } },
}

export const MATCHES = [
  // 지난 경기
  { id: 'm-gen-t1-1130', date: '2026-11-30T19:30', a: 'gen', b: 't1', status: 'done', score: [2, 1], stage: S.r2 },
  { id: 'm-t1-dk-1205', date: '2026-12-05T17:00', a: 't1', b: 'dk', status: 'done', score: [2, 0], stage: S.r3 },
  { id: 'm-gen-kt-1208', date: '2026-12-08T19:30', a: 'gen', b: 'kt', status: 'done', score: [2, 0], stage: S.r3 },
  { id: 'm-t1-hle-1210', date: '2026-12-10T17:00', a: 't1', b: 'hle', status: 'done', score: [2, 1], stage: S.r3, detail: true },
  { id: 'm-t1-kt-1212', date: '2026-12-12T17:00', a: 't1', b: 'kt', status: 'done', score: [2, 1], stage: S.r3, sets: ['t1', 'kt', 't1'] },
  { id: 'm-gen-hle-1213', date: '2026-12-13T17:00', a: 'gen', b: 'hle', status: 'done', score: [3, 2], stage: S.r3, sets: ['gen', 'hle', 'gen', 'hle', 'gen'] },
  { id: 'm-dk-bro-1213', date: '2026-12-13T19:30', a: 'dk', b: 'bro', status: 'done', score: [2, 0], stage: S.r3 },
  // 오늘
  { id: 'm-dns-ns-1216', date: '2026-12-16T14:00', a: 'dns', b: 'ns', status: 'done', score: [2, 0], stage: S.r3 },
  { id: 'm-t1-gen-1216', date: '2026-12-16T17:00', a: 't1', b: 'gen', status: 'live', score: [1, 0], set: 2, stage: S.r3 },
  { id: 'm-kt-bro-1216', date: '2026-12-16T19:30', a: 'kt', b: 'bro', status: 'upcoming', stage: S.r3 },
  // 예정
  { id: 'm-t1-hle-1217', date: '2026-12-17T17:00', a: 't1', b: 'hle', status: 'upcoming', stage: S.r3, detail: true },
  { id: 'm-kt-dk-1217', date: '2026-12-17T19:30', a: 'kt', b: 'dk', status: 'upcoming', stage: S.r3 },
  { id: 'm-gen-drx-1218', date: '2026-12-18T17:00', a: 'gen', b: 'drx', status: 'upcoming', stage: S.r3 },
  { id: 'm-bfx-ns-1218', date: '2026-12-18T19:30', a: 'bfx', b: 'ns', status: 'upcoming', stage: S.r3 },
  { id: 'm-hle-dns-1219', date: '2026-12-19T17:00', a: 'hle', b: 'dns', status: 'upcoming', stage: S.r4 },
  { id: 'm-t1-dk-1220', date: '2026-12-20T17:00', a: 't1', b: 'dk', status: 'upcoming', stage: S.r4 },
  { id: 'm-gen-bro-1220', date: '2026-12-20T19:30', a: 'gen', b: 'bro', status: 'upcoming', stage: S.r4 },
  { id: 'm-drx-kt-1221', date: '2026-12-21T17:00', a: 'drx', b: 'kt', status: 'upcoming', stage: S.r4 },
]

export const matchById = (id) => MATCHES.find((m) => m.id === id)
export const dayOf = (m) => m.date.slice(0, 10)
export const matchesOn = (day, teamId) =>
  MATCHES.filter((m) => dayOf(m) === day && (!teamId || m.a === teamId || m.b === teamId))
export const teamMatches = (teamId) => MATCHES.filter((m) => m.a === teamId || m.b === teamId)

// 홈 '다가오는 경기': 가장 빠른 경기부터 3개 (팀을 주면 그 팀 경기만)
export function homeMatches(teamId) {
  const list = teamId ? teamMatches(teamId) : MATCHES
  return list.filter((m) => m.status !== 'done' && m.date.slice(0, 10) >= TODAY)
    .sort((x, y) => x.date.localeCompare(y.date)).slice(0, 3)
}

// 팀의 지난 경기 중 가장 최근
export function lastMatch(teamId) {
  const done = MATCHES.filter((m) => m.status === 'done' && (!teamId || m.a === teamId || m.b === teamId) && m.sets)
  return done[done.length - 1]
}

export function nextMatch(teamId) {
  return MATCHES.find((m) => m.status === 'upcoming' && dayOf(m) > TODAY && (m.a === teamId || m.b === teamId))
}

// 순위 (그룹별) — 시안 예시 숫자
export const STANDINGS = {
  legend: [
    { team: 'gen', w: 19, l: 7, diff: '+22', rate: '73%' },
    { team: 'hle', w: 19, l: 7, diff: '+22', rate: '73%' },
    { team: 't1', w: 17, l: 9, diff: '+17', rate: '65%' },
    { team: 'dk', w: 15, l: 11, diff: '+8', rate: '58%' },
    { team: 'kt', w: 14, l: 12, diff: '+3', rate: '54%' },
  ],
  rise: [
    { team: 'bro', w: 10, l: 16, diff: '-7', rate: '39%' },
    { team: 'ns', w: 10, l: 16, diff: '-11', rate: '39%' },
    { team: 'bfx', w: 10, l: 16, diff: '-11', rate: '39%' },
    { team: 'dns', w: 8, l: 18, diff: '-15', rate: '31%' },
    { team: 'drx', w: 6, l: 20, diff: '-19', rate: '23%' },
  ],
}
export const ALL_STANDINGS = [...STANDINGS.legend, ...STANDINGS.rise]
export const rankOf = (teamId) => ALL_STANDINGS.findIndex((r) => r.team === teamId) + 1
export const recordOf = (teamId) => ALL_STANDINGS.find((r) => r.team === teamId)

// 최근 5경기 (W/L) — 예시
export const FORM = {
  t1: ['W', 'W', 'L', 'W', 'W'],
  gen: ['W', 'W', 'L', 'W', 'W'],
  hle: ['L', 'W', 'W', 'L', 'W'],
}

// 맞대결 전적 (T1 vs HLE) — 예정 경기 상세
export const H2H = {
  'm-t1-hle-1217': [
    { date: '2026.12.10', stage: { ko: '정규 시즌 3R', en: 'Regular season R3', zh: '常规赛 第3轮', vi: 'Vòng bảng R3' }, a: 2, b: 1 },
    { date: '2026.08.02', stage: { ko: '정규 시즌 2R', en: 'Regular season R2', zh: '常规赛 第2轮', vi: 'Vòng bảng R2' }, a: 1, b: 2 },
    { date: '2026.06.14', stage: { ko: '정규 시즌 1R', en: 'Regular season R1', zh: '常规赛 第1轮', vi: 'Vòng bảng R1' }, a: 2, b: 0 },
  ],
}

// 예상 라인업
export const LINEUP = {
  'm-t1-hle-1217': { a: ['zeus', 'oner', 'faker', 'peyz', 'keria'], b: ['kiin', 'canyon', 'zeka', 'gumayusi', 'career'] },
}

// 종료 경기 상세 (T1 vs HLE 12.10)
export const RESULT = {
  'm-t1-hle-1210': {
    time: '1:38',
    totals: [
      { key: 'kills', a: '49', b: '36' },
      { key: 'gold', a: '182.4k', b: '171.9k' },
      { key: 'towers', a: '22', b: '14' },
      { key: 'dragons', a: '8', b: '5' },
    ],
    sets: [
      { winner: 'hle', time: '31:02', kills: '12 : 17', dragA: ['ocean', 'infernal'], dragB: ['mountain', 'mountain', 'infernal'] },
      { winner: 't1', time: '28:44', kills: '21 : 8', dragA: ['infernal', 'hextech'], dragB: ['ocean'] },
      { winner: 't1', time: '38:10', kills: '16 : 11', dragA: ['chemtech', 'ocean', 'chemtech', 'chemtech'], dragB: ['cloud'], soul: 'a' },
    ],
    pog: { player: 'faker', set: 3, kda: '7 / 1 / 9' },
  },
}

// 종료된 경기의 결과: RESULT 에 직접 적은 게 없으면 점수·로스터로 예시 기록을 만들어요 (항상 같은 값)
export function resultOf(m) {
  if (!m || m.status !== 'done') return null
  if (RESULT[m.id]) return RESULT[m.id]
  let seed = [...m.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rnd = (lo, hi) => { seed = (seed * 1103515245 + 12345) >>> 0; return lo + (seed % (hi - lo + 1)) }
  const [sa, sb] = m.score
  const win = sa > sb ? m.a : m.b
  const lose = win === m.a ? m.b : m.a
  // 세트 승자: 주어진 게 없으면 진 팀 세트를 중간에 끼워 넣어요
  const sets = m.sets || (() => {
    const lw = Math.min(sa, sb)
    const out = []
    for (let i = 0; i < lw; i++) out.push(win, lose)
    while (out.filter((x) => x === win).length < Math.max(sa, sb)) out.push(win)
    return out
  })()
  const n = sets.length
  let ka = 0, kb = 0, ga = 0, gb = 0, ta = 0, tb = 0, da = 0, db = 0
  sets.forEach((w) => {
    const wk = rnd(14, 24), lk = rnd(5, 13), wg = rnd(62, 72), lg = rnd(52, 60), wt = rnd(8, 11), lt = rnd(2, 5), wd = rnd(2, 4), ld = rnd(0, 2)
    if (w === m.a) { ka += wk; kb += lk; ga += wg; gb += lg; ta += wt; tb += lt; da += wd; db += ld }
    else { ka += lk; kb += wk; ga += lg; gb += wg; ta += lt; tb += wt; da += ld; db += wd }
  })
  const mins = sets.reduce((t) => t + rnd(27, 38), 0)
  const pl = PLAYERS.filter((p) => p.team === win)
  const pog = pl.length ? pl[rnd(0, pl.length - 1)].id : null
  return {
    time: `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`,
    totals: [
      { key: 'kills', a: String(ka), b: String(kb) },
      { key: 'gold', a: `${ga}.${rnd(0, 9)}k`, b: `${gb}.${rnd(0, 9)}k` },
      { key: 'towers', a: String(ta), b: String(tb) },
      { key: 'dragons', a: String(da), b: String(db) },
    ],
    sets: sets.map((w) => ({ winner: w })),
    pog: pog && { player: pog, set: n, kda: `${rnd(4, 9)} / ${rnd(0, 3)} / ${rnd(5, 12)}` },
    kills: n,
  }
}

// 예매 일정
export const TICKETS = {
  next: { match: 'm-t1-dk-1220', open: '2026-12-18T14:00' },
  list: [
    { match: 'm-t1-hle-1217', state: 'onsale' },
    { match: 'm-kt-dk-1217', state: 'onsale' },
    { match: 'm-t1-dk-1220', state: 'soon', open: '2026-12-18T14:00' },
    { match: 'm-gen-hle-1213', state: 'soldout' },
  ],
}
