// 홈 하이라이트 포스터를 누르면 여는 영상. 이름(t1-01)은 포스터 파일 이름(t1-hl-01.webp)과 같은 번호예요.
// 포스터에 적힌 경기·날짜와 같은 LCK 공식 유튜브 영상이에요. 워치 목록(src/data/watch.js)에 이미 있는 영상이면 목록의 것을 그대로 써요.
// 디플러스 기아 02·03(EWC 2026)은 EWC 공식 채널이 다른 사이트 재생을 막아서 여기 없고, 홈에서 유튜브로 바로 열어요 (home/stage/engine/images.js)
import { HIGHLIGHTS } from '../../data/watch.js'

const L4 = (ko, en, zh, vi) => ({ ko, en, zh, vi })
const LCK = L4('2026 LCK', '2026 LCK', '2026 LCK', '2026 LCK')
const MSI = L4('2026 LCK 로드 투 MSI 최종전', '2026 LCK Road to MSI Final Match', '2026 LCK Road to MSI 最终战', '2026 LCK Road to MSI Trận cuối')
const PLAYIN = L4('MSI 2026 플레이-인 4라운드', 'MSI 2026 Play-In Round 4', 'MSI 2026 入围赛第4轮', 'MSI 2026 Vòng khởi động vòng 4')
const UPPER = (n) => L4(`2026 LCK 플레이오프 승자조 ${n}라운드`, `2026 LCK Playoffs Upper Round ${n}`, `2026 LCK 季后赛 胜者组第${n}轮`, `2026 LCK Playoffs Nhánh thắng vòng ${n}`)
const CUP = L4('2026 LCK CUP', '2026 LCK CUP', '2026 LCK CUP', '2026 LCK CUP')
const CUP_R1 = L4('2026 LCK CUP 플레이오프 1라운드', '2026 LCK CUP Playoffs Round 1', '2026 LCK CUP 季后赛 第1轮', '2026 LCK CUP Playoffs vòng 1')
const CUP_UP = (n) => L4(`2026 LCK CUP 플레이오프 승자조 ${n}라운드`, `2026 LCK CUP Playoffs Upper Round ${n}`, `2026 LCK CUP 季后赛 胜者组第${n}轮`, `2026 LCK CUP Playoffs Nhánh thắng vòng ${n}`)
const CUP_LOW = (n) => L4(`2026 LCK CUP 플레이오프 패자조 ${n}라운드`, `2026 LCK CUP Playoffs Lower Round ${n}`, `2026 LCK CUP 季后赛 败者组第${n}轮`, `2026 LCK CUP Playoffs Nhánh thua vòng ${n}`)
const CUP_FINAL = L4('2026 LCK CUP 결승', '2026 LCK CUP Grand Final', '2026 LCK CUP 总决赛', '2026 LCK CUP Chung kết')

// 번호: [유튜브 영상 번호, 길이(초), 경기 날짜, 대진, 대회]. 영상 번호만 있으면 워치 목록에 있는 영상
const VIDEOS = {
  't1-01': ['XAK1ou0mh2M', 2356, '2026-04-25', 'T1 vs BRO', LCK],
  't1-02': ['WtLIsobR0iI', 4837, '2026-06-14', 'T1 vs GEN', MSI],
  't1-03': ['Qxw8mQAhjTg', 2086, '2026-01-23', 'T1 vs KT', CUP],
  't1-04': ['tOMllmi8StI', 1993, '2026-07-01', 'T1 vs TLAW', PLAYIN],
  't1-05': ['Y7FFqtZsdRQ', 4996, '2026-08-29', 'T1 vs BFX', UPPER(1)],
  't1-06': ['371ANOqXhTk', 1879, '2026-04-26', 'T1 vs BFX', LCK],
  't1-07': ['UAUErgpdksM', 3092, '2026-05-16', 'GEN vs T1', LCK],
  't1-08': ['CL5Q-NAwiWw', 1861, '2026-04-04', 'T1 vs HLE', LCK],
  't1-09': ['3xa-4E3b6F8', 1929, '2026-04-29', 'NS vs T1', LCK],
  't1-10': ['vstQ3wsCTy8'],
  'gen-01': ['Vm_VfOvEVUU'],
  'gen-02': ['uXJrNQbZMnc', 4006, '2026-09-05', 'GEN vs HLE', UPPER(3)],
  'gen-03': ['uUOTytQqh_k', 2224, '2026-03-01', 'GEN vs BFX', CUP_FINAL],
  'gen-04': ['Vm_VfOvEVUU'],
  'gen-05': ['zHYgdAWW0-U', 1449, '2026-04-08', 'T1 vs GEN', LCK],
  'gen-06': ['vsJ_X8jbpUw', 3904, '2026-02-21', 'GEN vs BFX', CUP_UP(3)],
  'gen-07': ['bXx9fGhu9QY'],
  'gen-08': ['olezJKZz-AA', 2847, '2026-02-01', 'GEN vs HLE', CUP],
  'gen-09': ['YfZofrUwMtI', 1321, '2026-08-07', 'KT vs GEN', LCK],
  'gen-10': ['jV634OIsbm0'],
  'dk-01': ['xL-ZOjG-9IM', 1993, '2026-04-30', 'BFX vs DK', LCK],
  'dk-04': ['Lr-PLql2Tpc', 5676, '2026-02-22', 'T1 vs DK', CUP_LOW(3)],
  'dk-05': ['ov84ZdWid3w', 1986, '2026-04-11', 'DK vs GEN', LCK],
  'dk-06': ['YEPcPQOXZxg'],
  'dk-07': ['Owv8EO3pnEU', 4527, '2026-02-20', 'DK vs DNS', CUP_LOW(2)],
  'dk-08': ['a2UEQwLhlxo', 2890, '2026-07-30', 'HLE vs DK', LCK],
  'dk-09': ['dtdOlp2HSvw', 5601, '2026-02-13', 'DK vs DRX', CUP_R1],
  'dk-10': ['mPvuxZ2XrEg', 1584, '2026-04-23', 'BRO vs DK', LCK],
}

// 포스터 번호 → 워치에서 바로 틀 영상 (없는 번호면 null)
export function posterVideo(id) {
  if (!Object.hasOwn(VIDEOS, id || '')) return null
  const [yt, len, date, game, meta] = VIDEOS[id]
  const listed = Object.values(HIGHLIGHTS).flat().find((v) => v.yt === yt)
  if (listed) return listed
  return {
    id: 'poster-' + id, yt, play: true, len, date, meta,
    img: `watch/${id.split('-')[0]}/poster-${id}.webp`, // 이 영상의 유튜브 썸네일
    title: L4(`${game} 하이라이트`, `${game} Highlights`, `${game} 集锦`, `${game} Highlight`),
  }
}
