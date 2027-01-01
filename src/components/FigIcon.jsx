// 피그마에서 그대로 가져온 아이콘 (public/images/icons/)
// 마이 · 알림 · 워치에서 써요. 크기는 피그마 값 그대로라 name 만 적으면 돼요.
// tint: 아이콘을 글자색으로 칠해요 (팀 색 위에서 흰색/검정이 자동으로 맞춰져야 하는 곳)
import { img } from './Visuals.jsx'

// w·h: 아이콘 칸 크기 / parts: 조각이 여럿이거나 칸보다 작은 아이콘 [파일, 왼쪽, 위, 너비, 높이, 회전]
const ICONS = {
  back: { w: 24, h: 24 },
  chevron: { w: 16, h: 16 },
  edit: { w: 15, h: 15 },
  plus: { w: 20, h: 20 },
  close: { w: 16, h: 16 },
  gear: { w: 24, h: 24 },
  'bell-fill': { w: 20, h: 20 },
  mute: { w: 24, h: 24 },
  more: { w: 24, h: 24 },
  pause: { w: 37.44, h: 41.54 }, // 피그마 36 x 39.94 보다 조금 크게
  play: { w: 43.2, h: 57.6 }, // 피그마 33 x 44 의 1.3배 (일시정지와 비슷한 크기로 보여요)
  clock: { w: 14, h: 14 },
  crown: { w: 13, h: 10 },
  send: { w: 12.7273, h: 12.7273 },
  down: { w: 20, h: 21, parts: [['down', 3.42, 7.13, 13.1667, 7.625]] },
  'close-gray': { w: 22, h: 22, parts: [['close-gray', 4.68, 4.68, 12.65, 12.65]] },
  search: { w: 20, h: 17, parts: [['search-1', 3, 2.44, 12.3333, 10.7083], ['search-2', 12.58, 10.58, 5.25, 4.6875]] },
  expand: { w: 20, h: 20, parts: [['expand-1', 0, 11, 9, 9], ['expand-2', 10, 0, 10, 10, 180]] },
  'land-back': { w: 26, h: 26, parts: [['land-back', 7.69, 4.44, 9.5333, 17.1167]] },
  'land-mute': { w: 24, h: 24, parts: [['land-mute-1', 3.1, 4.6, 9.8, 14.8], ['land-mute-2', 14.6, 8.6, 6.8, 6.8]] },
  'land-more': { w: 24, h: 24, parts: [['dot', 10.7, 4.2, 2.6, 2.6], ['dot', 10.7, 10.7, 2.6, 2.6], ['dot', 10.7, 17.2, 2.6, 2.6]] },
  shrink: { w: 22, h: 22, parts: [['shrink', 2.84, 2.84, 16.3167, 16.3167]] },
}

export default function FigIcon({ name, tint, className }) {
  const { w, h, parts } = ICONS[name]
  const file = (f) => img(`icons/${f}.svg`)
  if (tint) {
    const m = `url(${file(name)}) center / ${w}px ${h}px no-repeat`
    return <span className={className} aria-hidden="true" style={{ display: 'block', flex: 'none', width: w, height: h, background: 'currentColor', WebkitMask: m, mask: m }} />
  }
  if (!parts) return <img className={className} src={file(name)} width={w} height={h} alt="" style={{ flex: 'none', maxWidth: 'none' }} />
  return (
    <span className={className} aria-hidden="true" style={{ position: 'relative', display: 'block', flex: 'none', width: w, height: h }}>
      {parts.map(([f, x, y, pw, ph, r], i) => (
        <img key={i} src={file(f)} width={pw} height={ph} alt="" style={{ position: 'absolute', left: x, top: y, maxWidth: 'none', transform: r ? `rotate(${r}deg)` : undefined }} />
      ))}
    </span>
  )
}
