// 환경설정 (피그마 '마이 · 환경설정') — 국가 및 언어 · 경기 시간 표시
import { useApp, COUNTRIES, LANGS } from '../../store.jsx'
import { SubHeader } from '../../components/Layout.jsx'
import { img } from '../../components/Visuals.jsx'
import { hm, md, weekday } from '../../time.js'
import './sub.css'

const SAMPLE = '2026-12-20T17:00' // 미리보기용 경기 시간 (한국 시간)

export default function Settings() {
  const { state, set, t } = useApp()
  const regions = COUNTRIES.filter((c) => c.lang === state.lang)
  const country = state.country || regions[0].id // 온보딩을 건너뛰어 비어 있으면 첫 지역으로 보여요
  // 언어를 바꾸면, 지금 나라가 그 언어 지역이 아닐 때 그 언어의 첫 지역으로 맞춰요
  const pickLang = (lang) => set((s) => ({ lang, country: COUNTRIES.find((c) => c.id === s.country)?.lang === lang ? s.country : COUNTRIES.find((c) => c.lang === lang).id }))
  return (
    <main className="sub page-enter">
      <SubHeader title={t('my.settings')} />
      <div className="set-body">
        <section className="set-group">
          <h2 className="set-label">{t('set.countryLang')}</h2>
          {/* 온보딩 국가/언어(C-3)와 같은 모양: 언어를 고르면 그 언어를 쓰는 지역만 아래에 나와요 */}
          <div className="sub-lang" role="tablist">
            {LANGS.map((l) => (
              <button key={l.id} role="tab" aria-selected={state.lang === l.id} className={state.lang === l.id ? 'on' : ''} onClick={() => pickLang(l.id)}>{l.label}</button>
            ))}
          </div>
          <p className="sub-reg-l">{t('set.region')}</p>
          <div className="sub-reg">
            {regions.map((c) => (
              <button key={c.id} lang={c.id === 'hk' || c.id === 'tw' ? 'zh-Hant' : undefined} className={country === c.id ? 'on' : ''} aria-pressed={country === c.id} onClick={() => set({ country: c.id })}>
                <img className="sub-flag" src={img(`flags/${c.code.toLowerCase()}.svg`)} alt="" /><span className="sub-reg-name">{c.native}</span><small>{c.code}</small>
              </button>
            ))}
          </div>
        </section>
        <section className="set-group">
          <h2 className="set-label">{t('set.timeShow')}</h2>
          <div className="sub-seg" role="tablist">
            {['kst', 'local'].map((m) => (
              <button key={m} role="tab" aria-selected={state.timeMode === m} className={state.timeMode === m ? 'on' : ''} onClick={() => set({ timeMode: m })}>{t(`set.time.${m}`)}</button>
            ))}
          </div>
          <div className="sub-preview">
            <small>{t('set.preview')}</small>
            <b>{md(SAMPLE, state.timeMode)} ({weekday(SAMPLE, state.lang, state.timeMode)}) {hm(SAMPLE, state.lang, state.timeMode)} · {state.timeMode === 'local' ? t('match.myTime') : 'KST'}</b>
            <span>{t('set.previewDesc')}</span>
          </div>
        </section>
      </div>
    </main>
  )
}
