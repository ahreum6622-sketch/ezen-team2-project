// 앱 전체에서 함께 쓰는 설정 (언어, 응원팀, 팀 테마, 시간 기준, 알림)
// 새로고침해도 남도록 브라우저(localStorage)에 저장해요
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DICT } from './i18n/index.js'

export const COUNTRIES = [
  { id: 'kr', code: 'KR', lang: 'ko', name: { ko: '대한민국', en: 'South Korea', zh: '韩国', vi: 'Hàn Quốc' }, native: '대한민국' },
  { id: 'us', code: 'US', lang: 'en', name: { ko: '미국', en: 'United States', zh: '美国', vi: 'Hoa Kỳ' }, native: 'United States' },
  { id: 'gb', code: 'GB', lang: 'en', name: { ko: '영국', en: 'United Kingdom', zh: '英国', vi: 'Vương quốc Anh' }, native: 'United Kingdom' },
  { id: 'ca', code: 'CA', lang: 'en', name: { ko: '캐나다', en: 'Canada', zh: '加拿大', vi: 'Canada' }, native: 'Canada' },
  { id: 'cn', code: 'CN', lang: 'zh', name: { ko: '중국', en: 'China', zh: '中国', vi: 'Trung Quốc' }, native: '中国' },
  { id: 'hk', code: 'HK', lang: 'zh', name: { ko: '홍콩', en: 'Hong Kong', zh: '中国香港', vi: 'Hồng Kông' }, native: '香港' },
  { id: 'tw', code: 'TW', lang: 'zh', name: { ko: '대만', en: 'Taiwan', zh: '中国台湾', vi: 'Đài Loan' }, native: '台灣' },
  { id: 'vn', code: 'VN', lang: 'vi', name: { ko: '베트남', en: 'Vietnam', zh: '越南', vi: 'Việt Nam' }, native: 'Việt Nam' },
]

export const LANGS = [
  { id: 'ko', label: '한국어' },
  { id: 'en', label: 'English' },
  { id: 'zh', label: '中文' },
  { id: 'vi', label: 'Tiếng Việt' },
]

const KEY = 'penta-state-v1'

const DEFAULT = {
  onboarded: false,
  country: null,
  lang: 'ko',
  teamId: null, // null 이면 라이트 팬 (응원팀 없음)
  teamTheme: true, // 팀 테마 켜기/끄기
  timeMode: 'kst', // 'kst' 또는 'local'(내 시간)
  nickname: null, // 마이에 보이는 닉네임 (없으면 시안 예시 이름)
  notifyOn: true, // 알림 받기 전체 켜기/끄기
  notify: { start: true, result: true, schedule: true, release: true, restock: true, notice: false },
  marketing: false, // 마케팅 정보 수신 동의
  alerts: {}, // 사용자가 누른 알림 신청 (경기·굿즈 id: true)
  readNoti: {}, // 읽은 알림
  likes: {}, // 찜한 굿즈
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    return saved ? { ...DEFAULT, ...saved } : DEFAULT
  } catch {
    return DEFAULT
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, setState] = useState(load)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* 저장이 막힌 브라우저에서는 그냥 넘어가요 */
    }
    // 중국어: 홍콩·대만은 번체(zh-Hant), 그 밖은 간체(zh-Hans) → global.css 가 글꼴을 골라요
    document.documentElement.lang = state.lang === 'zh' ? (['hk', 'tw'].includes(state.country) ? 'zh-Hant' : 'zh-Hans') : state.lang
  }, [state])

  const value = useMemo(() => {
    const set = (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }))
    const dict = DICT[state.lang] || DICT.ko
    // t('키', { 값 }) → 지금 언어의 문장
    const t = (key, vars) => {
      let s = dict[key] ?? DICT.ko[key] ?? key
      if (vars) for (const k in vars) s = s.replaceAll(`{${k}}`, vars[k])
      return s
    }
    // 데이터에 들어 있는 { ko, en, zh, vi } 중 지금 언어 고르기
    const L = (obj) => {
      if (obj == null || typeof obj !== 'object') return obj
      return obj[state.lang] ?? obj.ko ?? ''
    }
    const toggleAlert = (id) => set((s) => ({ alerts: { ...s.alerts, [id]: !s.alerts[id] } }))
    const showToast = (title, sub) => {
      setToast({ title, sub, key: Date.now() })
      clearTimeout(window.__pentaToast)
      window.__pentaToast = setTimeout(() => setToast(null), 2600)
    }
    const reset = () => setState(DEFAULT)
    return { state, set, t, L, toggleAlert, toast, showToast, reset }
  }, [state, toast])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
