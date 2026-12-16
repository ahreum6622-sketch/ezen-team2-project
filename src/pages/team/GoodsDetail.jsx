// 굿즈 상세: 판매 중 · 품절(재입고 알림) · 발매 예정(발매 알림) 세 가지 상태
import { useState } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { goodsById } from '../../data/goods.js'
import { teamById } from '../../data/teams.js'
import { playersOf } from '../../data/players.js'
import { themeVars } from '../../theme.js'
import { PageHeader } from '../../components/Layout.jsx'
import { GoodsArt } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { longDate, hm, dday, zoneLabel, addDays } from '../../time.js'
import './goods.css'

const SIZES = ['S', 'M', 'L', 'XL', '2XL']
const TIMINGS = ['day', 'm10', 'open']

export default function GoodsDetail() {
  const { goodsId } = useParams()
  const { state, set, t, L, showToast } = useApp()
  const g = goodsById(goodsId)
  const [size, setSize] = useState(null)
  const [mark, setMark] = useState('none')
  const [timing, setTiming] = useState({ m10: true, open: true })
  const [openInfo, setOpenInfo] = useState(false)
  const [page, setPage] = useState(0)
  if (!g) return <Navigate to="/team" replace />
  const team = teamById(g.team)
  const players = playersOf(team.id)
  const alertKey = `goods:${g.id}`
  const alerted = state.alerts[alertKey]
  const liked = state.likes[g.id]
  const sold = g.state === 'soldout'
  const soon = g.state === 'upcoming'
  const hasSizes = !!g.sizes
  const sizeOut = (s) => hasSizes && !g.sizes[s]

  const pickSize = (s) => setSize(s)
  const toggleLike = () => set((st) => ({ likes: { ...st.likes, [g.id]: !st.likes[g.id] } }))
  const setAlert = (title, sub) => {
    set((st) => ({ alerts: { ...st.alerts, [alertKey]: st.alerts[alertKey] ? false : (size || true) } }))
    if (!alerted) showToast(title, sub)
  }
  const buy = () => {
    if (hasSizes && !size) return showToast(t('goods.pickSize'))
    if (size && sizeOut(size)) return setAlert(t('goods.restockDone'), t('goods.restockSub'))
    window.open(team.site ? `https://${team.site}` : 'about:blank', '_blank', 'noopener')
  }

  return (
    <main className="gd page-enter" style={themeVars(team)}>
      <div className="gd-img">
        <PageHeader round share />
        <div className="gd-img-art" style={{ transform: `translateX(${page * -2}px)` }}>
          <GoodsArt kind={g.kind} team={team.id} />
        </div>
        {sold && <><span className="gd-img-dim" /><span className="gd-img-badge">{t('goods.allSold')}</span></>}
        {soon && (
          <span className="gd-img-soon">
            <b>{t('goods.upcoming')}</b>
            <small>{longDate(g.release, state.lang)} {hm(g.release, state.lang, 'kst')}</small>
          </span>
        )}
        <div className="gd-pager">
          {[0, 1, 2, 3].map((i) => <button key={i} className={i === page ? 'on' : ''} onClick={() => setPage(i)} aria-label={t('goods.imageN', { n: i + 1 })} />)}
        </div>
      </div>

      <div className="gd-info">
        <div className="gd-title">
          <small>{t('goods.store', { team: L(team.name) })}{g.featured ? ` · ${soon ? t('goods.newSeason') : t('goods.featured')}` : ''}</small>
          <h1>{L(g.name)}</h1>
          <p>
            <b className={sold ? 'muted' : ''}>{g.price ? t('goods.price', { p: g.price.toLocaleString() }) : t('goods.checkPrice')}</b>
            <small>{soon ? t('goods.expectedNote') : g.kind === 'jersey' ? t('goods.markingExtra') : ''}</small>
          </p>
        </div>

        {soon && (
          <section className="gd-sec">
            <h2>{t('goods.releaseInfo')}</h2>
            <div className="gd-count">
              <span className="gd-dday">D-{dday(g.release)}</span>
              <div>
                <b>{longDate(g.release, state.lang)} {hm(g.release, state.lang, 'kst')} KST</b>
                <span>{t('goods.myTimeShort', { date: longDate(g.release, state.lang, 'local'), time: hm(g.release, state.lang, 'local'), zone: zoneLabel(state.lang) })}</span>
                <small>{t('goods.soldFast')}</small>
              </div>
            </div>
            <dl className="gd-dl">
              <div><dt>{t('goods.seller')}</dt><dd>{t('goods.sellerV', { team: L(team.name) })}</dd></div>
              <div><dt>{t('goods.limit')}</dt><dd>{t('goods.limitV')}</dd></div>
              {g.kind === 'jersey' && <div><dt>{t('goods.marking')}</dt><dd>{t('goods.markingLater')}</dd></div>}
            </dl>
          </section>
        )}

        {soon ? (
          <section className="gd-sec">
            <div className="gd-sec-head">
              <h2>{t('goods.when')}</h2>
              <small>{t('goods.multi')}</small>
            </div>
            <div className="gd-chips">
              {TIMINGS.map((k) => (
                <button key={k} className={'gd-chip' + (timing[k] ? ' on' : '')} onClick={() => setTiming((x) => ({ ...x, [k]: !x[k] }))} aria-pressed={!!timing[k]}>
                  {timing[k] && <Icon name="check" size={13} stroke={2.6} />}
                  {t(`goods.t.${k}`)}
                </button>
              ))}
            </div>
            <p className="gd-help">{t('goods.sizeLater')}</p>
          </section>
        ) : hasSizes ? (
          <section className="gd-sec">
            <div className="gd-sec-head">
              <h2>{sold ? t('goods.alertSize') : t('goods.size')}</h2>
              <small>{t('goods.sizeGuide')} ›</small>
            </div>
            <div className="gd-chips">
              {SIZES.map((s) => (
                <button key={s} className={'gd-chip' + (size === s ? ' on' : '') + (sizeOut(s) ? ' out' : '')} onClick={() => pickSize(s)} aria-pressed={size === s}>
                  {s}
                  {sizeOut(s) && <Icon name="bell" size={14} />}
                </button>
              ))}
            </div>
            <p className="gd-help">
              {sold ? t('goods.alertSizeHelp') : SIZES.some(sizeOut) ? t('goods.sizeOutHelp', { s: SIZES.filter(sizeOut).join(', ') }) : t('goods.sizeAllIn')}
            </p>
          </section>
        ) : null}

        {!soon && !sold && g.kind === 'jersey' && players.length > 0 && (
          <section className="gd-sec">
            <div className="gd-sec-head">
              <h2>{t('goods.marking')}</h2>
              <small>{t('goods.byRoster')}</small>
            </div>
            <div className="gd-chips wrap">
              <button className={'gd-chip' + (mark === 'none' ? ' on' : '')} onClick={() => setMark('none')}>{t('goods.noMark')}</button>
              {players.map((p) => (
                <button key={p.id} className={'gd-chip' + (mark === p.id ? ' on' : '')} onClick={() => setMark(p.id)}>{state.lang === 'ko' ? p.ko : p.nick}</button>
              ))}
            </div>
          </section>
        )}

        <section className="gd-sec">
          <h2>{t('goods.shipping')}</h2>
          <dl className="gd-dl">
            <div><dt>{t('goods.domestic')}</dt><dd>{t('goods.domesticV')}</dd></div>
            <div><dt>{t('goods.overseas')}</dt><dd>{t('goods.overseasV')}</dd></div>
            <div><dt>{t('goods.refund')}</dt><dd>{t('goods.refundV')}</dd></div>
          </dl>
        </section>

        <section className="gd-sec">
          <button className="gd-fold" onClick={() => setOpenInfo((v) => !v)} aria-expanded={openInfo}>
            <h2>{t('goods.detailInfo')}</h2>
            <small>{openInfo ? t('common.fold') : t('goods.unfold')} {openInfo ? '⌃' : '⌄'}</small>
          </button>
          {openInfo && <p className="gd-help">{t('goods.detailBody')}</p>}
        </section>
        <p className="gd-sample">{t('goods.sample')}</p>
      </div>

      <div className="gd-cta">
        <button className={'gd-like' + (liked ? ' on' : '')} onClick={toggleLike} aria-pressed={!!liked} aria-label={t('goods.like')}>
          <Icon name="heart" size={22} />
        </button>
        {soon ? (
          alerted ? (
            <button className="gd-main done" onClick={() => setAlert()}>
              <Icon name="bell" size={18} /> {t('goods.releaseSet')}
            </button>
          ) : (
            <button className="gd-main" onClick={() => setAlert(t('goods.releaseDone'), t('goods.releaseDoneSub', { date: longDate(g.release, state.lang) }))}>
              <Icon name="bell" size={18} /> {t('goods.releaseAlert')}
            </button>
          )
        ) : sold ? (
          alerted ? (
            <button className="gd-main done" onClick={() => setAlert()}>
              <Icon name="bell" size={18} /> {t('goods.restockSet', { s: typeof alerted === 'string' ? alerted : '' }).trim()}
            </button>
          ) : (
            <button className="gd-main" onClick={() => (hasSizes && !size ? showToast(t('goods.pickAlertSize')) : setAlert(t('goods.restockDone'), t('goods.restockSub')))}>
              <Icon name="bell" size={18} /> {t('goods.restockAlert')}
            </button>
          )
        ) : size && sizeOut(size) ? (
          <button className={'gd-main' + (alerted ? ' done' : '')} onClick={() => setAlert(t('goods.restockDone'), t('goods.restockSub'))}>
            <Icon name="bell" size={18} /> {alerted ? t('goods.restockSet', { s: size }) : t('goods.restockSize', { s: size })}
          </button>
        ) : (
          <button className="gd-main" onClick={buy}>
            {t('goods.buy')} <Icon name="external" size={16} />
          </button>
        )}
      </div>
    </main>
  )
}
