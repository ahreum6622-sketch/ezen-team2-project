// 경기 탭 (순위 · 일정 · 예매 · 경기 상세)
// 안쪽 내용은 public/match/ 에 있어요 (stage.html)
import { useSearchParams } from 'react-router-dom'
import SeriesResult from './SeriesResult.jsx'
import StageFrame from '../../components/StageFrame.jsx'
import { useApp } from '../../store.jsx'

// 알림에서 바로 여는 경기 → 안쪽 경기 id
const MATCH = { '/match/m-t1-kt-1212': 't1-kt' }
// 주소 뒤: ?seg=rank|schedule|ticket 탭 열기 · ?open=경기id 그 경기 상세 열기(팀 화면에서 와요)
function target({ pathname, search }) {
  const q = new URLSearchParams(search)
  const open = MATCH[pathname] || q.get('open')
  if (open) return { open, deep: true }
  return q.get('seg') ? { tab: q.get('seg') } : {}
}

export default function MatchStage() {
  const { t } = useApp()
  const [params] = useSearchParams()
  const series = params.get('series')
  if (series) return <SeriesResult key={series} series={series} />
  return <StageFrame page="match/stage.html" title={t('tab.match')} target={target} />
}
