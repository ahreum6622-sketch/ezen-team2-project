// 임시 이미지: 팀 로고, 선수 사진, 굿즈 그림
// 실제 로고·사진이 생기면 이 파일만 바꾸면 앱 전체에 적용돼요.
import { teamById } from '../data/teams.js'
import { mix } from '../theme.js'

// 이미지 파일 위치: public/images/ (피그마에서 가져온 그대로)
// 바꾸고 싶으면 같은 이름으로 파일만 덮어쓰면 돼요.
export const img = (path) => `images/${path}`

// 흰 로고라서 밝은 배경 위에서는 색을 뒤집어야 하는 팀
const WHITE_LOGO = ['dk', 'drx']

// 팀 로고 (light: 밝은 배경 위에 놓을 때)
// 로고 가로:세로 비율 (가로로 긴 로고는 같은 size에서 작아 보여요)
const LOGO_RATIO = { t1: 2.51, dk: 2.33, hle: 1.8, gen: 1.18, bro: 1.05, bfx: 1, kt: 0.98, drx: 0.77, ns: 0.75, dns: 0.43 }

// optical: 로고마다 보이는 크기(면적)가 비슷하도록 size를 조정해요
export function TeamLogo({ id, size: base = 26, light = false, optical = false }) {
  const team = teamById(id)
  if (!team) return null
  const r = LOGO_RATIO[id] || 1
  const size = optical ? Math.round(base * Math.sqrt(Math.max(r, 1 / r) / 1.18)) : base
  return (
    <img
      className="team-logo"
      src={img(`logos/${id}.png`)}
      alt={team.name.en}
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size, objectFit: 'contain', flex: 'none', filter: light && WHITE_LOGO.includes(id) ? 'invert(1)' : undefined }}
    />
  )
}

// 사진이 있는 선수 (public/images/players/아이디.webp)
export const PHOTOS = ['faker', 'zeus', 'oner', 'peyz', 'keria', 'kiin', 'canyon', 'chovy', 'duro', 'zeka', 'taeyoon', 'showmaker', 'lucid', 'smash', 'doran', 'kingen']

// 선수 사진 (사진이 없으면 팀 색 실루엣)
export function PlayerPhoto({ id, team, label, style, className, fit = 'cover' }) {
  const t = teamById(team)
  const c = t ? t.color : '#4A38A0'
  const has = id && PHOTOS.includes(id)
  return (
    <div
      className={className}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${mix(c, '#ffffff', 0.12)} 0%, ${mix(c, '#000000', 0.55)} 100%)`,
        ...style,
      }}
      role="img"
      aria-label={label || ''}
    >
      {has ? (
        <img src={img(`players/${id}.webp`)} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit, objectPosition: 'center top' }} />
      ) : (
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
          <circle cx="50" cy="40" r="17" fill="rgba(0,0,0,0.35)" />
          <path d="M18 100c2-22 16-34 32-34s30 12 32 34z" fill="rgba(0,0,0,0.35)" />
        </svg>
      )}
    </div>
  )
}

// 굿즈 그림
export function GoodsArt({ kind, team, dark }) {
  if (team === 't1' && (kind === 'tee' || kind === 'pouch'))
    return <img src={img(`goods/t1-${kind}.png`)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
  const t = teamById(team)
  const c = t ? t.color : '#352873'
  const ink = dark ? '#ffffff' : '#141418'
  const abbr = t ? t.abbr : ''
  const common = { width: '100%', height: '100%', viewBox: '0 0 200 160', 'aria-hidden': true }
  if (kind === 'jersey' || kind === 'tee')
    return (
      <svg {...common}>
        <path d="M70 30 52 38 30 62l18 16 12-10v66h80V68l12 10 18-16-22-24-18-8c-4 10-14 16-30 16S74 40 70 30z" fill={kind === 'tee' ? '#1c1c20' : '#fafafa'} stroke="rgba(0,0,0,0.12)" />
        <path d="M60 68v8h80v-8" fill="none" stroke={c} strokeWidth="5" />
        <text x="100" y="112" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontWeight="700" fontSize="30" fill={kind === 'tee' ? '#fff' : ink}>{abbr}</text>
      </svg>
    )
  if (kind === 'stick')
    return (
      <svg {...common}>
        <circle cx="100" cy="58" r="40" fill={c} opacity="0.25" />
        <circle cx="100" cy="58" r="26" fill={c} />
        <circle cx="100" cy="58" r="14" fill="#fff" opacity="0.6" />
        <rect x="92" y="82" width="16" height="58" rx="6" fill="#2a2a30" />
        <rect x="92" y="88" width="16" height="6" fill={c} />
      </svg>
    )
  if (kind === 'muffler')
    return (
      <svg {...common}>
        <rect x="20" y="62" width="160" height="36" rx="4" fill={c} />
        <rect x="20" y="70" width="160" height="4" fill="#fff" opacity="0.5" />
        <rect x="20" y="86" width="160" height="4" fill="#fff" opacity="0.5" />
        <text x="100" y="86" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontWeight="700" fontSize="16" fill="#fff">{abbr} · LCK</text>
        {[24, 34, 44, 156, 166, 176].map((x) => <rect key={x} x={x} y={98} width="3" height="14" fill={c} />)}
      </svg>
    )
  if (kind === 'keyring' || kind === 'pouch')
    return (
      <svg {...common}>
        <circle cx="100" cy="36" r="12" fill="none" stroke="#bbb" strokeWidth="4" />
        <rect x="72" y="50" width="56" height="70" rx="16" fill={c} />
        <text x="100" y="94" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontWeight="700" fontSize="22" fill="#fff">{abbr}</text>
      </svg>
    )
  return null
}
