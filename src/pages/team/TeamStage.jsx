// 팀 탭 (팀 메인 · 선수 · 굿즈)
// 안쪽 내용은 src/pages/team/stage/ 에 있어요 (이미지는 public/team/, 불러오는 페이지는 team-stage.html)
import StageFrame from '../../components/StageFrame.jsx'
import { useApp } from '../../store.jsx'

// 알림에서 바로 여는 굿즈 → 안쪽 화면 이름 (gdu 발매 예정, gds 품절)
const GOODS = { '/goods/t1-jersey-2027': 'gdu', '/goods/t1-keyring': 'gds' }
const target = ({ pathname }) => (GOODS[pathname] ? { key: GOODS[pathname], deep: true } : {})

export default function TeamStage() {
  const { t } = useApp()
  return <StageFrame page="team-stage.html" title={t('tab.team')} target={target} />
}
