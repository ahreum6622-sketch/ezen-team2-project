// 날짜·시간 표시
// 경기 시간은 모두 한국 시간(KST)으로 저장하고, 화면에서 'KST' 또는 '내 시간'으로 바꿔 보여줘요.

// 시안 기준 '오늘' (예시 데이터가 이 날짜에 맞춰져 있어요)
export const TODAY = '2026-12-16'

const LOCALE = { ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', vi: 'vi-VN' }

export const KST = 'Asia/Seoul'
export const myZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || KST
  } catch {
    return KST
  }
}

// '2026-12-16T17:00' (한국 시간) → Date
export const kst = (s) => new Date(`${s}:00+09:00`)

function parts(date, lang, zone, opts) {
  return new Intl.DateTimeFormat(LOCALE[lang] || 'ko-KR', { timeZone: zone, ...opts }).format(date)
}

// 시:분 (24시간)
export function hm(s, lang, mode) {
  const zone = mode === 'local' ? myZone() : KST
  return parts(kst(s), lang, zone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}

// 12.16 형식
export function md(s, mode = 'kst') {
  const zone = mode === 'local' ? myZone() : KST
  const d = new Intl.DateTimeFormat('en-CA', { timeZone: zone, month: '2-digit', day: '2-digit' }).format(kst(s))
  return d.replace('-', '.')
}

// 요일 (짧게)
export function weekday(s, lang, mode = 'kst') {
  const zone = mode === 'local' ? myZone() : KST
  return parts(kst(s), lang, zone, { weekday: 'short' })
}

// 12월 16일 (수) 처럼 긴 날짜
export function longDate(s, lang, mode = 'kst') {
  const zone = mode === 'local' ? myZone() : KST
  return parts(kst(s), lang, zone, { month: 'long', day: 'numeric', weekday: 'short' })
}

// 2026년 12월
export function monthTitle(dateStr, lang) {
  return parts(kst(`${dateStr}T12:00`), lang, KST, { year: 'numeric', month: 'long' })
}

// 시간대 짧은 이름 (예: PST, GMT+7)
export function zoneLabel(lang) {
  const zone = myZone()
  try {
    const p = new Intl.DateTimeFormat(LOCALE[lang] || 'en-US', { timeZone: zone, timeZoneName: 'short' }).formatToParts(new Date())
    return p.find((x) => x.type === 'timeZoneName')?.value || zone
  } catch {
    return zone
  }
}

// 오늘부터 며칠 남았는지 (D-day)
export function dday(dateStr) {
  const a = kst(`${TODAY}T00:00`)
  const b = kst(`${dateStr.slice(0, 10)}T00:00`)
  return Math.round((b - a) / 86400000)
}

// dateStr 에 n일 더하기
export function addDays(dateStr, n) {
  const d = kst(`${dateStr}T12:00`)
  d.setUTCDate(d.getUTCDate() + n)
  return new Intl.DateTimeFormat('en-CA', { timeZone: KST, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}
