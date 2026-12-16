// 팀 상세: 로스터 · 소개 · 굿즈 탭
// 다른 팀을 볼 때도 그 팀 색으로 보여줘요
import { useState } from 'react'
import { Link, useParams, useSearchParams, Navigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { teamById } from '../../data/teams.js'
import { playersOf, playerById } from '../../data/players.js'
import { goodsOf } from '../../data/goods.js'
import { TRANSFERS } from '../../data/news.js'
import { rankOf, recordOf } from '../../data/matches.js'
import { themeVars, mix } from '../../theme.js'
import { PageHeader } from '../../components/Layout.jsx'
import { TeamLogo, PlayerPhoto, GoodsArt, img, PHOTOS } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import { longDate, hm, dday, zoneLabel } from '../../time.js'
import './team.css'

// 팀별 대표 기록 (T1만 시안이 있어요)
const TEAM_STATS = {
  t1: [
    { v: { ko: '6회', en: '6×', zh: '6次', vi: '6 lần' }, k: 'team.worlds' },
    { v: { ko: '10회', en: '10×', zh: '10次', vi: '10 lần' }, k: 'team.lckWins' },
    { v: '2023–25', k: 'team.threepeat' },
  ],
}
// 트로피 진열장 (피그마 '팀 상세 – 소개 · v16'): 위치는 시안 361×241 기준 %
// wins: [연도, 스플릿(sp 스프링·su 서머·wi 윈터, 없으면 연도만)]
const TROPHIES = {
  t1: [
    { id: 'worlds', file: 'worlds', x: 5.3, w: 15.5, wins: [[2013], [2015], [2016], [2023], [2024], [2025]], note: [['2013~2016', 'skt'], ['2023~2025', 't1']] },
    { id: 'lck', file: 'lck', x: 31, w: 14.1, wins: [[2013, 'su'], [2014, 'wi'], [2015, 'sp'], [2015, 'su'], [2016, 'sp'], [2017, 'sp'], [2019, 'sp'], [2019, 'su'], [2020, 'sp'], [2022, 'sp']], note: [['2013~2019', 'skt'], ['2020~2022', 't1']] },
    { id: 'msi', file: 'msi', x: 58.4, w: 9.1, wins: [[2016], [2017]], note: [['2016~2017', 'skt']] },
    { id: 'ewc', file: 'ewc', x: 82.5, w: 11.1, wins: [[2024]], note: [['2024', 't1']] },
  ],
}

export default function TeamDetail() {
  const { teamId } = useParams()
  const [sp, setSp] = useSearchParams()
  const { state, set, t, L, showToast } = useApp()
  const team = teamById(teamId)
  if (!team) return <Navigate to="/team" replace />
  const tab = sp.get('tab') || 'roster'
  const mine = state.teamId === team.id
  const rec = recordOf(team.id)
  const stats = TEAM_STATS[team.id] || [
    { v: t('team.rankN', { n: rankOf(team.id) }), k: 'team.currentRank' },
    { v: `${rec.w}-${rec.l}`, k: 'team.wl' },
    { v: rec.rate, k: 'team.winRate' },
  ]
  const setMine = () => {
    set({ teamId: mine ? null : team.id, teamTheme: true })
    showToast(mine ? t('team.unpicked') : t('team.picked', { team: L(team.name) }), mine ? t('team.unpickedSub') : t('team.pickedSub'))
  }

  return (
    <main className="td page-enter" style={themeVars(team)}>
      <section className="td-hero" style={{ background: `linear-gradient(180deg, ${mix(team.color, '#000000', 0.25)} 0%, ${mix(team.color, '#000000', 0.75)} 60%, ${mix(team.color, '#000000', 0.92)} 100%)` }}>
        <PageHeader
          round={false}
          right={
            <div className="td-hero-actions">
              <button className={'pagehead-btn td-heart' + (mine ? ' on' : '')} onClick={setMine} aria-pressed={mine} aria-label={t('team.myFav')}>
                <Icon name="heart" size={22} />
              </button>
            </div>
          }
        />
        <div className="td-logo">{team.id === 't1' ? <img src={img('logos/t1-white.png')} alt={team.abbr} /> : <TeamLogo id={team.id} size={96} />}</div>
        {tab === 'intro' ? (
          // 시안 '팀 상세 – 소개 · v16': 팀 이름 + 모토 + 버튼, 숫자 요약 없음
          <>
            <b className="td-name">{team.abbr}</b>
            <p className="td-motto">{team.motto ? `"${team.motto}"` : L(team.fullName)}</p>
            <div className="td-actions">
              <button className={'btn' + (mine ? ' on' : '')} onClick={setMine} aria-pressed={mine}>
                <Icon name="heart" size={16} /> {t('team.myFav')}
              </button>
              <Link className="btn" to="/home/notice">{t('team.fanmeet')}</Link>
            </div>
          </>
        ) : (
          <>
            <p className="td-motto">{L(team.fullName)}{team.motto ? ` · "${team.motto}"` : ''}</p>
            <div className="td-stats">
              {stats.map((s, i) => (
                <div key={i}>
                  <b>{L(s.v)}</b>
                  <small>{t(s.k)}</small>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
      <nav className="td-tabs" role="tablist">
        {['roster', 'intro', 'goods'].map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp({ tab: k }, { replace: true })}>
            {t(`team.tab.${k}`)}
          </button>
        ))}
      </nav>
      <div className="td-body">
        {tab === 'roster' && <Roster team={team} />}
        {tab === 'intro' && <Intro team={team} mine={mine} setMine={setMine} />}
        {tab === 'goods' && <GoodsTab team={team} />}
      </div>
    </main>
  )
}

// 피그마 로스터 카드용 누끼 사진이 있는 선수
const ROSTER_PHOTOS = ['zeus', 'oner', 'faker', 'peyz', 'keria']

function Roster({ team }) {
  const { t, L } = useApp()
  const list = playersOf(team.id)
  const tr = TRANSFERS.filter((x) => x.from === team.id || x.to === team.id)
  return (
    <>
      <div className="td-roster">
        {list.length ? (
          list.map((p) => (
            <Link key={p.id} to={`/team/${team.id}/player/${p.id}`} className="td-pl">
              <span className="td-pl-photo">
                <span className="td-pl-pos">{p.pos}</span>
                {p.isNew && <span className="td-pl-new">NEW</span>}
                {ROSTER_PHOTOS.includes(p.id) ? (
                  <img className="td-pl-img" src={img(`roster/${p.id}.webp`)} alt={p.nick} loading="lazy" />
                ) : (
                  <PlayerPhoto id={p.id} team={team.id} label={p.nick} style={{ position: 'absolute', inset: 0, ...(PHOTOS.includes(p.id) ? { background: '#141416' } : {}) }} />
                )}
              </span>
              <b>{p.ko}</b>
              <img className="td-pl-frame" src={img('frame-challenger.png')} alt="" />
            </Link>
          ))
        ) : (
          <p className="td-roster-empty">{t('team.rosterSoon')}</p>
        )}
      </div>
      <section>
        <h2 className="h-sub">{t('team.transfers')}</h2>
        <div className="td-tr">
          {tr.length ? (
            tr.map((x) => {
              const p = playerById(x.player)
              const isIn = x.to === team.id
              return (
                <div key={x.id} className="td-tr-row">
                  <span className="td-tr-date">{x.date}</span>
                  <TeamLogo id={isIn ? x.to : x.to} size={28} />
                  <div>
                    <b>{p.pos} · {p.ko}</b>
                    <small>{L(teamById(x.from).fullName)} → {L(teamById(x.to).fullName)}</small>
                  </div>
                  <span className={'td-pill ' + (isIn ? 'in' : 'out')}>{isIn ? 'IN' : 'OUT'}</span>
                </div>
              )
            })
          ) : (
            <p className="td-roster-empty">{t('team.noTransfers')}</p>
          )}
        </div>
      </section>
    </>
  )
}

function Intro({ team, mine, setMine }) {
  const { t, L } = useApp()
  const trophies = TROPHIES[team.id]
  return (
    <>
      <div className="td-intro-card">
        <b>{t(`team.intro.${team.id}`) !== `team.intro.${team.id}` ? t(`team.intro.${team.id}`) : L(team.fullName)}</b>
        <small>{team.motto ? `"${team.motto}"` : t('team.introSoon')}</small>
      </div>
      {trophies && <Cabinet team={team} trophies={trophies} />}
      {team.site && (
        <a className="td-link" href={`https://${team.site}`} target="_blank" rel="noreferrer">
          <Icon name="globe" />
          <span>
            <b>{t('team.site')}</b>
            <small>{team.site}</small>
          </span>
          <Icon name="external" size={18} />
        </a>
      )}
    </>
  )
}

function Cabinet({ team, trophies }) {
  const { t } = useApp()
  const [open, setOpen] = useState(null)
  const cur = trophies.find((x) => x.id === open)
  return (
    <section>
      <h2 className="h-sub" style={{ marginBottom: 12 }}>{t('team.trophies')}</h2>
      <div className="td-cab" style={{ backgroundImage: `url(${img('trophies/cabinet.webp')})` }} onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
        <span className="td-cab-tint" style={{ background: team.color }} />
        {trophies.map((tr) => (
          <button key={tr.id} className={'td-cab-item' + (open === tr.id ? ' on' : '')} style={{ left: `${tr.x}%`, width: `${tr.w}%` }}
            onClick={() => setOpen(open === tr.id ? null : tr.id)} aria-expanded={open === tr.id}>
            <img src={img(`trophies/${tr.file}.png`)} alt="" />
          </button>
        ))}
        {trophies.map((tr) => (
          <span key={tr.id} className="td-cab-label" style={{ left: `${tr.x + tr.w / 2}%` }}>
            {t(`trophy.${tr.id}`)} <b>×{tr.wins.length}</b>
          </span>
        ))}
        {cur && (
          <div className="td-tip" style={{ '--at': `${cur.x + cur.w / 2}%` }} role="dialog">
            <b className="td-tip-title">{t('trophy.won', { name: t(`trophy.${cur.id}`) })} <em>{t('trophy.times', { n: cur.wins.length })}</em></b>
            <div className="td-tip-chips">
              {cur.wins.map(([y, sp], i) => <span key={i}>{sp ? t(`trophy.split.${sp}`, { y }) : y}</span>)}
            </div>
            <small>{cur.note.map(([yr, nm]) => `${yr} ${t(`trophy.name.${nm}`)}`).join(' · ')}</small>
          </div>
        )}
        {cur && <i className="td-tip-arrow" style={{ left: `${cur.x + cur.w / 2}%` }} />}
      </div>
      <p className="td-cab-hint">{t('team.trophyHint')}</p>
    </section>
  )
}

function GoodsTab({ team }) {
  const { state, t, L } = useApp()
  const all = goodsOf(team.id)
  const upcoming = all.find((g) => g.featured && g.state === 'upcoming')
  const feature = upcoming || all.find((g) => g.featured)
  const rest = all.filter((g) => !g.featured && g.id !== feature?.id).slice(0, 4)
  return (
    <>
      {feature && (
        <Link to={`/goods/${feature.id}`} className="gd-feature">
          <div className="gd-feature-img">
            <GoodsArt kind={feature.kind} team={team.id} />
            {feature.state === 'upcoming' ? (
              <span className="gd-badge soon">{t('goods.soonD', { d: dday(feature.release) })}</span>
            ) : (
              <span className="gd-badge">{t('goods.featured')}</span>
            )}
          </div>
          <div className="gd-feature-info">
            <small>{t('goods.store', { team: L(team.name) })}</small>
            <b>{L(feature.name)}</b>
            {feature.state === 'upcoming' ? (
              <p>
                {t('goods.releaseAt', { date: longDate(feature.release, state.lang), time: hm(feature.release, state.lang, 'kst') })}
                {' · '}
                {t('goods.myTime', { date: longDate(feature.release, state.lang, 'local'), time: hm(feature.release, state.lang, 'local'), zone: zoneLabel(state.lang) })}
              </p>
            ) : (
              <p>{t('goods.markingNote')}</p>
            )}
            <div className="gd-price-row">
              <b>{feature.price ? t('goods.price', { p: feature.price.toLocaleString() }) : t('goods.checkPrice')}{feature.state === 'upcoming' ? ` ${t('goods.expected')}` : ''}</b>
              {feature.state === 'upcoming' ? (
                <span className="point"><Icon name="bell" size={14} />{t('goods.releaseAlert')}</span>
              ) : (
                <span>{t('common.detail')} ›</span>
              )}
            </div>
          </div>
        </Link>
      )}
      <section>
        <h2 className="h-sub" style={{ marginBottom: 14 }}>{t('goods.daily')}</h2>
        <div className="gd-grid">
          {rest.map((g) => (
            <Link key={g.id} to={`/goods/${g.id}`} className="gd-card">
              <span className="gd-card-img">
                <GoodsArt kind={g.kind} team={team.id} dark />
                {g.state === 'soldout' && <><span className="gd-dim" /><span className="gd-sold">{t('goods.soldout')}</span></>}
                {g.state === 'upcoming' && <span className="gd-soon">{t('goods.soonD', { d: dday(g.release) })}</span>}
                {g.member && g.state !== 'soldout' && <span className="gd-member">{t('goods.member')}</span>}
              </span>
              <small>{t('goods.store', { team: L(team.name) })}</small>
              <b>{L(g.name)}</b>
              <em className={!g.price || g.state === 'soldout' ? 'muted' : ''}>{g.price ? t('goods.price', { p: g.price.toLocaleString() }) : t('goods.checkPrice')}</em>
            </Link>
          ))}
        </div>
      </section>
      <a className="gd-store" href={team.site ? `https://${team.site}` : '#'} target="_blank" rel="noreferrer">
        {t('goods.storeAll', { team: L(team.name) })} <Icon name="external" size={16} />
      </a>
    </>
  )
}
