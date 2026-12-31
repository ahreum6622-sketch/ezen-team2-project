// 팀 탭 (팀 메인 · 선수 · 굿즈)
// 안쪽 내용은 src/pages/team/stage/ 에 있어요 (이미지는 public/team/, 불러오는 페이지는 team-stage.html)
import StageFrame from '../../components/StageFrame.jsx'
import { useApp } from '../../store.jsx'
import { useLocation } from 'react-router-dom'

// 알림에서 바로 여는 굿즈 → 안쪽 화면 이름 (gdu 발매 예정, gds 품절)
const GOODS = { '/goods/t1-jersey-2027': 'gdu', '/goods/t1-keyring': 'gds' }
function target({ pathname, search }) {
  if (GOODS[pathname]) return { key: GOODS[pathname], deep: true }
  const params = new URLSearchParams(search)
  if (pathname === '/team/goods') return { key: 'tg', item: params.get('item') || '', deep: true }
  const team = params.get('team')
  return team ? { team, player: params.get('player') || '', deep: true } : {}
}

export default function TeamStage() {
  const { t } = useApp()
  const { pathname, search } = useLocation()
  // 순위에서 연 팀/선수와 일반 팀 탭 사이를 오갈 때만 프레임을 새로 연다.
  const entry = pathname === '/team/goods' || new URLSearchParams(search).has('team') ? pathname + search : 'team'
  return <StageFrame key={entry} page="team-stage.html" title={t('tab.team')} target={target} />
}
