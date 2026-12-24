// 고객센터 (피그마 '마이 · 고객센터') — 검색 · 자주 묻는 질문(주제 칩 · 펼치기) · 문의 및 신고
import { useState } from 'react'
import { useApp } from '../../store.jsx'
import { SubHeader } from '../../components/Layout.jsx'
import Icon from '../../components/Icon.jsx'
import { Row } from './My.jsx'
import './sub.css'

const TOPICS = ['all', 'watch', 'noti', 'team', 'lang']
const FAQ = [
  { id: 'watch', topic: 'watch' },
  { id: 'team', topic: 'team' },
  { id: 'noti', topic: 'noti' },
  { id: 'goods', topic: 'all' },
]

export default function Support() {
  const { t } = useApp()
  const [topic, setTopic] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState('watch')
  const list = FAQ.filter((f) => (topic === 'all' || f.topic === topic) && (!q.trim() || (t(`faq.${f.id}.q`) + t(`faq.${f.id}.a`)).toLowerCase().includes(q.trim().toLowerCase())))
  const soon = () => {} // 연결할 화면이 아직 없어서 눌러도 아무 일도 안 일어나요
  return (
    <main className="sub page-enter">
      <SubHeader title={t('my.support')} />
      <div className="set-body">
        <label className="sub-search">
          <Icon name="search" size={20} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('faq.search')} aria-label={t('faq.search')} />
        </label>
        <section className="set-group sub-faq">
          <h2 className="set-label">{t('faq.title')}</h2>
          <div className="set-chips">
            {TOPICS.map((k) => (
              <button key={k} className={topic === k ? 'on' : ''} aria-pressed={topic === k} onClick={() => setTopic(k)}>{t(`faq.t.${k}`)}</button>
            ))}
          </div>
          <ul>
            {list.map((f) => {
              const on = open === f.id
              return (
                <li key={f.id} className={'sub-qa' + (on ? ' on' : '')}>
                  <button onClick={() => setOpen(on ? null : f.id)} aria-expanded={on}>
                    <b>{t(`faq.${f.id}.q`)}</b>
                    <Icon name="down" size={20} />
                  </button>
                  {on && <p>{t(`faq.${f.id}.a`)}</p>}
                </li>
              )
            })}
            {!list.length && <li className="nt-empty">{t('faq.empty')}</li>}
          </ul>
        </section>
        <section className="set-group">
          <h2 className="set-label">{t('faq.contact')}</h2>
          <div className="set-card">
            <button className="set-row" onClick={soon}>
              <span className="set-row-txt"><b>{t('faq.email')}</b><small>{t('faq.email.d')}</small></span>
              <Icon name="chevron" size={16} className="set-chev" />
            </button>
            <Row onClick={soon} label={t('faq.report')} />
          </div>
        </section>
      </div>
    </main>
  )
}
