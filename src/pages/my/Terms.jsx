// 약관 및 정책 (피그마 '마이 · 이용약관 / 개인정보 처리방침')
import { useApp } from '../../store.jsx'
import { SubHeader, Switch } from '../../components/Layout.jsx'
import { Row } from './My.jsx'
import './sub.css'

export default function Terms() {
  const { state, set, t } = useApp()
  const soon = () => {} // 연결할 화면이 아직 없어서 눌러도 아무 일도 안 일어나요
  return (
    <main className="sub page-enter">
      <SubHeader title={t('my.terms')} />
      <div className="set-body">
        <section className="set-group">
          <h2 className="set-label">{t('terms.policy')}</h2>
          <div className="set-card">
            <Row onClick={soon} label={t('terms.service')} />
            <Row onClick={soon} label={t('terms.privacy')} />
          </div>
        </section>
        <section className="set-group">
          <h2 className="set-label">{t('terms.consent')}</h2>
          <div className="set-card">
            <div className="set-row">
              <span className="set-row-txt"><b>{t('terms.marketing')}</b><small>{t('terms.marketing.d')}</small></span>
              <Switch on={state.marketing} onChange={(v) => set({ marketing: v })} label={t('terms.marketing')} />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
