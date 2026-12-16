// 롤파크 직관 가이드: 다음 경기 · 구역 안내 · 준비물 · 가는 길 · 핵심 정보 · 타임라인 · 즐길거리
import { useState } from 'react'
import { useApp } from '../../store.jsx'
import { PageHeader, SectionHead } from '../../components/Layout.jsx'
import Icon from '../../components/Icon.jsx'
import { img } from '../../components/Visuals.jsx'
import { hm, zoneLabel } from '../../time.js'
import './guide.css'

const NEXT = { date: '2026-12-16T17:00', a: 'T1', b: 'GEN', open: '2026-12-16T16:00' }
const CHECK = ['ticket', 'id', 'card', 'battery', 'stick']
const ROUTES = {
  subway: [
    { mark: 'M', key: 'sub1' },
    { mark: 'W', key: 'sub2' },
    { mark: '3F', key: 'sub3' },
  ],
  airport: [
    { mark: 'A', key: 'air1' },
    { mark: 'M', key: 'air2' },
    { mark: '3F', key: 'sub3' },
  ],
  taxi: [
    { mark: 'T', key: 'taxi1' },
    { mark: '3F', key: 'sub3' },
  ],
}
const TIMELINE = [
  { time: '16:00', key: 'tl1' },
  { time: '16:20', key: 'tl2' },
  { time: '16:50', key: 'tl3' },
  { time: '17:00', key: 'tl4' },
  { time: 'END', key: 'tl5' },
]
const PLACES = ['place1', 'place2', 'place3']

export default function Guide() {
  const { state, t } = useApp()
  const [zone, setZone] = useState('B')
  const [checked, setChecked] = useState({ ticket: true, id: true, card: true, battery: true })
  const [route, setRoute] = useState(state.country && state.country !== 'kr' ? 'airport' : 'subway')
  const toggle = (k) => setChecked((c) => ({ ...c, [k]: !c[k] }))

  return (
    <main className="guide page-enter">
      <section className="guide-top top-grad">
        <PageHeader title={t('guide.title')} round={false} />
        <div className="guide-title">
          <h2>LoL PARK</h2>
          <p>{t('guide.place')}</p>
        </div>
        <div className="guide-next">
          <div className="guide-dday">
            <small>TODAY</small>
            <b>{hm(NEXT.date, state.lang, 'kst')}</b>
          </div>
          <div>
            <b>{t('guide.nextLine', { a: NEXT.a, b: NEXT.b, time: hm(NEXT.open, state.lang, 'kst') })}</b>
            <small>{t('guide.myTime', { time: hm(NEXT.date, state.lang, 'local'), zone: zoneLabel(state.lang) })}</small>
          </div>
        </div>
      </section>

      <div className="guide-body">
        <section className="guide-sec">
          <SectionHead title={t('guide.zones')} />
          <SeatMap zone={zone} setZone={setZone} />
          <div className="guide-zone-info">
            <b>{t('guide.zoneName', { z: zone })}</b>
            <small>{t(`guide.zone${zone}`)}</small>
          </div>
        </section>

        <section className="guide-sec">
          <SectionHead title={t('guide.checklist')} />
          <ul className="guide-check">
            {CHECK.map((k) => (
              <li key={k}>
                <button className={'guide-item' + (checked[k] ? ' done' : '')} onClick={() => toggle(k)} aria-pressed={!!checked[k]}>
                  <span className="guide-box">{checked[k] && <Icon name="check" size={14} stroke={2.6} />}</span>
                  <span>
                    <b>{t(`guide.c.${k}`)}</b>
                    {t(`guide.c.${k}.sub`) !== `guide.c.${k}.sub` && <small>{t(`guide.c.${k}.sub`)}</small>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="guide-sec">
          <SectionHead title={t('guide.route')} note={t('guide.routeNote')} />
          <div className="guide-tabs">
            {Object.keys(ROUTES).map((k) => (
              <button key={k} className={route === k ? 'on' : ''} onClick={() => setRoute(k)} aria-pressed={route === k}>
                {t(`guide.r.${k}`)}
              </button>
            ))}
          </div>
          <ol className="guide-steps">
            {ROUTES[route].map((s, i, arr) => (
              <li key={s.key + i}>
                <div className="guide-rail">
                  <span className={i === 0 ? 'first' : ''}>{s.mark}</span>
                  {i < arr.length - 1 && <i />}
                </div>
                <div>
                  <b>{t(`guide.s.${s.key}`)}</b>
                  <small>{t(`guide.s.${s.key}.d`)}</small>
                  <em>{t(`guide.s.${s.key}.en`)}</em>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="guide-sec">
          <div className="guide-facts">
            {['loc', 'station', 'seats', 'ticket'].map((k) => (
              <div key={k}>
                <small>{t(`guide.f.${k}`)}</small>
                <b>{t(`guide.f.${k}.v`)}</b>
              </div>
            ))}
          </div>
          <p className="guide-note">{t('guide.factsNote')}</p>
        </section>

        <section className="guide-sec">
          <SectionHead title={t('guide.timeline')} note={t('guide.timelineNote')} />
          <ol className="guide-tl">
            {TIMELINE.map((s, i) => (
              <li key={s.key} className={i === 0 ? 'now' : ''}>
                <b className="num">{s.time}</b>
                <div>
                  <b>{t(`guide.${s.key}`)}</b>
                  <small>{t(`guide.${s.key}.d`)}</small>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="guide-sec">
          <SectionHead title={t('guide.around')} note={t('guide.aroundNote')} />
          <div className="guide-places">
            {PLACES.map((k, i) => (
              <div key={k} className="guide-place">
                <img className="guide-place-art" src={img(`places/place${i + 1}.webp`)} alt="" loading="lazy" />
                <b>{t(`guide.${k}`)}</b>
                <small>{t(`guide.${k}.d`)}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

// 좌석 배치도: 가운데 무대를 7개 구역(A~G)이 감싸요. 선택한 구역만 포인트 색, 나머지는 낮은 위계.
const CX = 200, CY = 110, R_IN = 100, R_OUT = 196
const ZONES = [
  ['A', 184, 214], ['B', 146, 180], ['C', 110, 142], ['D', 76, 106], ['E', 38, 70], ['F', 0, 34], ['G', 326, 356],
]
const pt = (r, a) => [CX + r * Math.cos((a * Math.PI) / 180), CY + r * Math.sin((a * Math.PI) / 180)]
function arcPath(a1, a2) {
  const [x1, y1] = pt(R_OUT, a1), [x2, y2] = pt(R_OUT, a2), [x3, y3] = pt(R_IN, a2), [x4, y4] = pt(R_IN, a1)
  return `M${x1} ${y1} A${R_OUT} ${R_OUT} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${R_IN} ${R_IN} 0 0 0 ${x4} ${y4}Z`
}

function SeatMap({ zone, setZone }) {
  const { t } = useApp()
  return (
    <div className="guide-map">
      <svg viewBox="0 0 400 322" role="group" aria-label={t('guide.zones')}>
        {ZONES.map(([id, a1, a2]) => {
          const [lx, ly] = pt((R_IN + R_OUT) / 2, (a1 + a2) / 2)
          const on = zone === id
          return (
            <g key={id} className={'guide-zone' + (on ? ' on' : '')} onClick={() => setZone(id)} role="button" tabIndex={0}
              aria-pressed={on} aria-label={t('guide.zoneName', { z: id })}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setZone(id)}>
              <path d={arcPath(a1, a2)} />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central">{t('guide.zoneName', { z: id })}</text>
            </g>
          )
        })}
        <circle className="guide-stage" cx={CX} cy={CY} r={R_IN - 12} />
        <text className="guide-stage-txt" x={CX} y={CY} textAnchor="middle" dominantBaseline="central">STAGE</text>
        <text className="guide-gate" x={14} y={314} textAnchor="start">{t('guide.gate', { g: 'W' })}</text>
        <text className="guide-gate" x={386} y={314} textAnchor="end">{t('guide.gate', { g: 'E' })}</text>
      </svg>
    </div>
  )
}
